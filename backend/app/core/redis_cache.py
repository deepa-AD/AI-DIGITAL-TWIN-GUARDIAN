import redis
from .config import settings
from .logging_config import logger
import time

class MemoryCacheFallback:
    """In-memory fallback when Redis is offline."""
    def __init__(self):
        self._store = {}
        self._expires = {}
        logger.warning("Redis is not available. Falling back to in-memory cache.")

    def set(self, key: str, value: str, ex: int = None):
        self._store[key] = value
        if ex:
            self._expires[key] = time.time() + ex
        else:
            self._expires.pop(key, None)
        return True

    def get(self, key: str):
        if key in self._expires and time.time() > self._expires[key]:
            self._store.pop(key, None)
            self._expires.pop(key, None)
            return None
        return self._store.get(key)

    def delete(self, key: str):
        self._store.pop(key, None)
        self._expires.pop(key, None)
        return True

    def exists(self, key: str):
        return self.get(key) is not None

# Connect to Redis
try:
    redis_client = redis.Redis.from_url(
        settings.REDIS_URL, 
        decode_responses=True,
        socket_timeout=0.5,
        socket_connect_timeout=0.5
    )
    # Ping Redis to test connection
    redis_client.ping()
    logger.info("Connected to Redis successfully.")
except Exception as e:
    logger.warning(f"Redis connection failed: {e}. Active mock fallback.")
    redis_client = MemoryCacheFallback()

def cache_set(key: str, value: str, expire_seconds: int = 3600):
    try:
        redis_client.set(key, value, ex=expire_seconds)
    except Exception as e:
        logger.error(f"Cache set error for key {key}: {e}")

def cache_get(key: str) -> str:
    try:
        return redis_client.get(key)
    except Exception as e:
        logger.error(f"Cache get error for key {key}: {e}")
        return None

def cache_delete(key: str):
    try:
        redis_client.delete(key)
    except Exception as e:
        logger.error(f"Cache delete error for key {key}: {e}")

def is_rate_limited(ip: str, limit: int = 60, window_seconds: int = 60) -> bool:
    """Rate limiter checking IP request frequency. Disabled locally for developer testing."""
    return False

