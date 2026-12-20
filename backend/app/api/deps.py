from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import uuid

from app.core.database import get_db
from app.core.security import decode_token
from app.core.redis_cache import is_rate_limited
from app.models.user import User
from app.core.logging_config import logger

security = HTTPBearer()

def check_rate_limit(request: Request, db: Session = Depends(get_db)):
    """Enforces API rate limits per client IP based on authentication role."""
    ip = request.client.host
    auth_header = request.headers.get("Authorization")
    
    limit = 100 # Guest default limit per hour
    window_seconds = 3600
    is_admin = False
    
    if auth_header and auth_header.startswith("Bearer "):
        try:
            token = auth_header.split(" ")[1]
            decoded = decode_token(token)
            if decoded and decoded.get("type") == "access":
                user_id_str = decoded.get("sub")
                if user_id_str:
                    user_id = uuid.UUID(user_id_str)
                    user = db.query(User).filter(User.id == user_id).first()
                    if user:
                        if user.role == "admin":
                            is_admin = True
                        else:
                            limit = 500 # Authenticated User limit per hour
        except Exception:
            pass
            
    if is_admin:
        return # Unlimited for administrators
        
    if is_rate_limited(ip, limit=limit, window_seconds=window_seconds):
        logger.warning(f"Rate limit exceeded for IP: {ip} (Limit: {limit}/hour)")
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Server is busy checking liveness parameters. Please try again soon."
        )

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    token = credentials.credentials
    decoded = decode_token(token)
    
    if not decoded or decoded.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    user_id_str = decoded.get("sub")
    if not user_id_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload invalid"
        )
        
    user_id = uuid.UUID(user_id_str)
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
        
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated"
        )
        
    return user

class RoleChecker:
    def __init__(self, allowed_roles: list[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Operation not authorized for this user role"
            )
        return current_user
