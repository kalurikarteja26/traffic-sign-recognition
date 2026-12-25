"""
backend/cache.py

Redis caching layer with automatic thread-safe in-memory TTL fallback.
- Uses Redis automatically whenever `redis` is installed and REDIS_URL is reachable.
- Falls back cleanly to a local in-memory TTL cache if Redis is not running,
  so local development and single-container deployments still get fast caching
  without crashing.
"""

import json
import logging
import threading
import time
from typing import Any, Optional

from backend.config import settings

logger = logging.getLogger("aerovision.cache")

_lock = threading.Lock()
_memory_store: dict[str, tuple[float, str]] = {}
_redis_client = None
_redis_checked = False
_redis_retry_after = 0.0


def _get_redis():
    """Lazily connects to Redis; retries at most once every 30s if unreachable."""
    global _redis_client, _redis_checked, _redis_retry_after

    if _redis_client is not None:
        return _redis_client

    now = time.monotonic()
    if _redis_checked and now < _redis_retry_after:
        return None

    _redis_checked = True
    _redis_retry_after = now + 30.0

    if not settings.CACHE_ENABLED or not settings.REDIS_URL:
        return None

    try:
        import redis  # type: ignore

        client = redis.Redis.from_url(
            settings.REDIS_URL,
            decode_responses=True,
            socket_connect_timeout=0.4,
            socket_timeout=0.4,
        )
        client.ping()
        _redis_client = client
        logger.info("Connected to Redis cache at %s", settings.REDIS_URL)
        return _redis_client
    except Exception as exc:
        logger.info("Redis unavailable (%s); using in-memory TTL cache fallback.", exc)
        _redis_client = None
        return None


def _drop_redis():
    global _redis_client, _redis_retry_after
    _redis_client = None
    _redis_retry_after = time.monotonic() + 30.0


def cache_get(key: str) -> Optional[Any]:
    """Retrieve JSON-decoded value from Redis or fallback memory cache."""
    if not settings.CACHE_ENABLED:
        return None

    client = _get_redis()
    if client is not None:
        try:
            raw = client.get(key)
            if raw is not None:
                return json.loads(raw)
            return None
        except Exception as exc:
            logger.warning("Redis GET failed (%s); falling back to memory.", exc)
            _drop_redis()

    now = time.monotonic()
    with _lock:
        entry = _memory_store.get(key)
        if not entry:
            return None
        expires_at, raw = entry
        if expires_at <= now:
            _memory_store.pop(key, None)
            return None
        try:
            return json.loads(raw)
        except Exception:
            _memory_store.pop(key, None)
            return None


def cache_set(key: str, value: Any, ttl_seconds: int = 300) -> bool:
    """Store JSON-serializable value with TTL in Redis or fallback memory cache."""
    if not settings.CACHE_ENABLED:
        return False

    try:
        raw = json.dumps(value, default=str)
    except Exception as exc:
        logger.warning("Cache serialization failed for key=%s: %s", key, exc)
        return False

    client = _get_redis()
    if client is not None:
        try:
            client.setex(key, ttl_seconds, raw)
            return True
        except Exception as exc:
            logger.warning("Redis SET failed (%s); falling back to memory.", exc)
            _drop_redis()

    expires_at = time.monotonic() + ttl_seconds
    with _lock:
        # Keep memory store bounded so it never grows unbounded
        if len(_memory_store) > 512:
            now = time.monotonic()
            expired = [k for k, (exp, _) in _memory_store.items() if exp <= now]
            for k in expired:
                _memory_store.pop(k, None)
            if len(_memory_store) > 512:
                # Evict oldest inserted key
                _memory_store.pop(next(iter(_memory_store)), None)
        _memory_store[key] = (expires_at, raw)
    return True


def cache_delete_prefix(prefix: str) -> int:
    """Invalidate all keys starting with the given prefix."""
    deleted = 0

    client = _get_redis()
    if client is not None:
        try:
            keys = list(client.scan_iter(match=f"{prefix}*"))
            if keys:
                deleted += int(client.delete(*keys))
        except Exception as exc:
            logger.warning("Redis DELETE failed (%s); clearing memory fallback.", exc)
            _drop_redis()

    with _lock:
        matching = [k for k in _memory_store if k.startswith(prefix)]
        for k in matching:
            _memory_store.pop(k, None)
            deleted += 1

    return deleted


def get_cache_status() -> dict[str, Any]:
    """Return active cache backend status for /api/health."""
    if not settings.CACHE_ENABLED:
        return {"enabled": False, "backend": "disabled"}

    client = _get_redis()
    if client is not None:
        return {"enabled": True, "backend": "redis", "url": settings.REDIS_URL}

    with _lock:
        now = time.monotonic()
        active_keys = sum(1 for exp, _ in _memory_store.values() if exp > now)
    return {
        "enabled": True,
        "backend": "memory-fallback",
        "active_keys": active_keys,
        "note": "Start Redis and set REDIS_URL to switch to Redis automatically.",
    }
