import logging
import sys
from logging.handlers import RotatingFileHandler
import os

# Create logs directory if not exists
os.makedirs("logs", exist_ok=True)

# Logger format
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - [%(filename)s:%(lineno)d] - %(message)s"

def setup_logging():
    logger = logging.getLogger("guardian")
    logger.setLevel(logging.INFO)

    # Console Handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(logging.Formatter(LOG_FORMAT))
    logger.addHandler(console_handler)

    # File Handler
    file_handler = RotatingFileHandler(
        "logs/guardian.log", 
        maxBytes=10485760,  # 10MB
        backupCount=5
    )
    file_handler.setFormatter(logging.Formatter(LOG_FORMAT))
    logger.addHandler(file_handler)

    return logger

logger = setup_logging()
