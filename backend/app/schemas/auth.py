from pydantic import BaseModel, EmailStr
from typing import Optional, Any

class UserRegister(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class MfaVerify(BaseModel):
    mfa_token: str
    code: str

class MfaCode(BaseModel):
    code: str

class UserResponse(BaseModel):
    id: Any
    email: EmailStr
    role: str
    is_verified: bool
    is_mfa_enabled: bool

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str
    user: Optional[UserResponse] = None
