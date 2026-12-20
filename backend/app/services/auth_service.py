from sqlalchemy.orm import Session
from fastapi import HTTPException, status
import pyotp
from datetime import datetime, timezone
import uuid
import qrcode
import base64
from io import BytesIO
from app.models.user import User
from app.models.audit_log import AuditLog
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.core.redis_cache import cache_set, cache_get, cache_delete
from app.core.logging_config import logger

class AuthService:
    @staticmethod
    def register_user(db: Session, email: str, password: str) -> User:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already registered"
            )
        
        # Create user
        hashed = hash_password(password)
        verification_token = str(uuid.uuid4())
        user = User(
            email=email,
            hashed_password=hashed,
            verification_token=verification_token,
            is_active=True,
            is_verified=False,  # Needs email verification
            role="user"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        # Log action
        audit = AuditLog(
            user_id=user.id,
            action="USER_REGISTERED",
            details=f"User registered with email: {email}"
        )
        db.add(audit)
        db.commit()

        logger.info(f"New user registered: {email}")
        return user

    @staticmethod
    def verify_email(db: Session, token: str) -> bool:
        user = db.query(User).filter(User.verification_token == token).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid verification token"
            )
        
        user.is_verified = True
        user.verification_token = None
        db.commit()

        # Log action
        audit = AuditLog(
            user_id=user.id,
            action="EMAIL_VERIFIED",
            details=f"Email verified successfully for: {user.email}"
        )
        db.add(audit)
        db.commit()
        
        return True

    @staticmethod
    def login_user(db: Session, email: str, password: str) -> dict:
        user = db.query(User).filter(User.email == email).first()
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password"
            )
        
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is deactivated"
            )

        # If MFA is enabled, return partial success to trigger MFA input
        if user.is_mfa_enabled:
            mfa_session_token = str(uuid.uuid4())
            # Cache the user ID for 5 minutes waiting for MFA
            cache_set(f"mfa_pending:{mfa_session_token}", str(user.id), expire_seconds=300)
            return {
                "mfa_required": True,
                "mfa_token": mfa_session_token
            }

        # Generate tokens
        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id)
        
        # Save refresh token in Redis
        cache_set(f"refresh_token:{user.id}", refresh_token, expire_seconds=7*86400)

        # Log action
        audit = AuditLog(
            user_id=user.id,
            action="USER_LOGIN",
            details=f"Successful login for user: {user.email}"
        )
        db.add(audit)
        db.commit()

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": {
                "id": str(user.id),
                "email": user.email,
                "role": user.role,
                "is_verified": user.is_verified,
                "is_mfa_enabled": user.is_mfa_enabled
            }
        }

    @staticmethod
    def enable_mfa_setup(db: Session, user: User) -> dict:
        if user.is_mfa_enabled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="MFA is already enabled"
            )
        
        # Generate new secret if not exists
        if not user.mfa_secret:
            user.mfa_secret = pyotp.random_base32()
            db.commit()

        totp = pyotp.TOTP(user.mfa_secret)
        provisioning_uri = totp.provisioning_uri(
            name=user.email,
            issuer_name="AI Digital Twin Guardian"
        )
        
        # Generate QR code image using qrcode & Pillow
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(provisioning_uri)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")
        buffered = BytesIO()
        img.save(buffered, format="PNG")
        qr_base64 = base64.b64encode(buffered.getvalue()).decode("utf-8")
        qr_data_uri = f"data:image/png;base64,{qr_base64}"
        
        return {
            "secret": user.mfa_secret,
            "provisioning_uri": provisioning_uri,
            "qr_code": qr_data_uri
        }

    @staticmethod
    def verify_and_enable_mfa(db: Session, user: User, code: str) -> bool:
        if not user.mfa_secret:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="MFA setup has not been initiated"
            )

        totp = pyotp.TOTP(user.mfa_secret)
        if not totp.verify(code):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid MFA verification code"
            )

        user.is_mfa_enabled = True
        db.commit()

        # Log action
        audit = AuditLog(
            user_id=user.id,
            action="MFA_ENABLED",
            details=f"MFA verified and enabled for: {user.email}"
        )
        db.add(audit)
        db.commit()

        return True

    @staticmethod
    def verify_mfa_login(db: Session, mfa_token: str, code: str) -> dict:
        user_id_str = cache_get(f"mfa_pending:{mfa_token}")
        if not user_id_str:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="MFA session expired or invalid"
            )

        user_id = uuid.UUID(user_id_str)
        user = db.query(User).filter(User.id == user_id).first()
        if not user or not user.is_mfa_enabled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid request details"
            )

        totp = pyotp.TOTP(user.mfa_secret)
        if not totp.verify(code):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid MFA verification code"
            )

        # Remove temporary token
        cache_delete(f"mfa_pending:{mfa_token}")

        # Generate tokens
        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id)
        
        # Save refresh token in Redis
        cache_set(f"refresh_token:{user.id}", refresh_token, expire_seconds=7*86400)

        # Log action
        audit = AuditLog(
            user_id=user.id,
            action="USER_MFA_LOGIN",
            details=f"Successful MFA login for user: {user.email}"
        )
        db.add(audit)
        db.commit()

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": {
                "id": str(user.id),
                "email": user.email,
                "role": user.role,
                "is_verified": user.is_verified,
                "is_mfa_enabled": user.is_mfa_enabled
            }
        }

    @staticmethod
    def refresh_session_tokens(db: Session, refresh_token: str) -> dict:
        from app.core.security import decode_token
        decoded = decode_token(refresh_token)
        if not decoded or decoded.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired refresh token"
            )

        user_id_str = decoded.get("sub")
        stored_token = cache_get(f"refresh_token:{user_id_str}")
        
        if stored_token != refresh_token:
            # Token reuse detected or revoked
            if user_id_str:
                cache_delete(f"refresh_token:{user_id_str}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token revocation triggered. Please re-authenticate."
            )

        user_id = uuid.UUID(user_id_str)
        user = db.query(User).filter(User.id == user_id).first()
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User account inactive"
            )

        # Generate new pair (rotation)
        new_access_token = create_access_token(user.id)
        new_refresh_token = create_refresh_token(user.id)

        # Save new refresh token
        cache_set(f"refresh_token:{user.id}", new_refresh_token, expire_seconds=7*86400)

        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer"
        }

    @staticmethod
    def logout_user(user_id: uuid.UUID):
        # Remove refresh token from Redis
        cache_delete(f"refresh_token:{user_id}")
        logger.info(f"User logged out and refresh token revoked: {user_id}")
