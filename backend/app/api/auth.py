from fastapi import APIRouter, Depends, status, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.auth import UserRegister, UserLogin, MfaVerify, MfaCode, TokenResponse, UserResponse
from app.services.auth_service import AuthService
from app.api.deps import get_current_user, check_rate_limit
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"], dependencies=[Depends(check_rate_limit)])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    user = AuthService.register_user(db, payload.email, payload.password)
    return user

@router.post("/login", response_model=dict)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    # Returns tokens OR mfa_token if MFA is enabled
    return AuthService.login_user(db, payload.email, payload.password)

@router.get("/verify-email/{token}")
def verify_email(token: str, db: Session = Depends(get_db)):
    AuthService.verify_email(db, token)
    return {"detail": "Email verified successfully"}

@router.post("/enable-mfa-setup")
def mfa_setup(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return AuthService.enable_mfa_setup(db, user)

@router.post("/verify-and-enable-mfa")
def verify_and_enable_mfa(payload: MfaCode, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    AuthService.verify_and_enable_mfa(db, user, payload.code)
    return {"detail": "MFA has been successfully verified and activated"}

@router.post("/verify-mfa-login", response_model=TokenResponse)
def verify_mfa_login(payload: MfaVerify, db: Session = Depends(get_db)):
    return AuthService.verify_mfa_login(db, payload.mfa_token, payload.code)

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(refresh_token: str, db: Session = Depends(get_db)):
    return AuthService.refresh_session_tokens(db, refresh_token)

@router.post("/logout")
def logout(user: User = Depends(get_current_user)):
    AuthService.logout_user(user.id)
    return {"detail": "Successfully logged out and session revoked"}
