from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from .config import settings
from .logging_config import logger

Base = declarative_base()

db_url = settings.DATABASE_URL
try:
    # Quick connectivity test with 1-second timeout
    connect_args = {}
    if "postgresql" in db_url:
        connect_args["connect_timeout"] = 1
    test_engine = create_engine(db_url, connect_args=connect_args)
    with test_engine.connect() as conn:
        pass
    logger.info("Connected to database successfully.")
    engine = create_engine(
        db_url,
        pool_pre_ping=True,
        pool_size=20,
        max_overflow=10,
        connect_args=connect_args
    )
except Exception as e:
    logger.warning(f"Database connection failed: {e}. Falling back to SQLite file (guardian_local.db) for runtime continuity.")
    db_url = "sqlite:///./guardian_local.db"
    engine = create_engine(
        db_url,
        connect_args={"check_same_thread": False, "timeout": 30}
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
