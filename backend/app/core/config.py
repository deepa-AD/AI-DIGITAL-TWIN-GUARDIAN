import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "AI Digital Twin Guardian"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "3cb4d75d315993de79c93213038a8e100c5c36adbbbe722f6797db127ff4f6a9")
    AES_SECRET_KEY: str = os.getenv("AES_SECRET_KEY", "y2n6h2k8n4e5w0u1c3p8y6t4r2v9b1x7")  # 32 bytes for AES-256
    ALGORITHM: str = "HS256"
    
    # Token expiration
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://guardian_user:guardian_secure_password@localhost:5432/guardian_db"
    )
    
    # Redis
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Storage
    SECURE_STORAGE_PATH: str = os.getenv("SECURE_STORAGE_PATH", "./secure_storage")
    
    # MFA
    MFA_ISSUER: str = os.getenv("MFA_ISSUER", "AIDigitalTwinGuardian")

settings = Settings()

# Ensure secure storage directory exists
os.makedirs(settings.SECURE_STORAGE_PATH, exist_ok=True)
