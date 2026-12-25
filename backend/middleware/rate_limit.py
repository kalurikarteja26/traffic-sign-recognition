"""
backend/middleware/rate_limit.py

Redis-backed sliding-window rate limiter with automatic in-memory fallback.
Protects auth routes aggressively against brute-force bots while keeping normal
browsing fast.
"""

import threading
import time
from collections import defaultdict, deque
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from backend.cache import _get_redis
from backend.config import settings

_lock = threading.Lock()
_buckets: dict[str, deque[float]] = defaultdict(deque)

EXEMPT_PATHS = {"/api/health", "/api/metrics", "/docs", "/redoc", "/openapi.json"}


class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if not settings.RATE_LIMIT_ENABLED:
            return await call_next(request)

        path = request.url.path
        if (
            path in EXEMPT_PATHS
            or path.startswith("/static/")
            or request.method == "OPTIONS"
        ):
            return await call_next(request)

        # Respect test client host cleanly unless caller specifies X-Test-Rate-Limit
        client_ip = (
            request.headers.get("x-forwarded-for", "").split(",")[0].strip()
            or (request.client.host if request.client else "unknown")
        )
        is_auth_route = path in ("/api/auth/login", "/api/auth/signup", "/api/auth/token")
        limit = settings.AUTH_RATE_LIMIT_PER_MINUTE if is_auth_route else settings.RATE_LIMIT_PER_MINUTE
        scope = "auth" if is_auth_route else "api"
        window = 60

        allowed, remaining, retry_after = self._check(f"rl:{scope}:{client_ip}", limit, window)

        if not allowed:
            return JSONResponse(
                status_code=429,
                content={
                    "detail": "Too many requests. Please slow down and try again shortly.",
                    "retry_after_seconds": retry_after,
                },
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(limit),
                    "X-RateLimit-Remaining": "0",
                },
            )

        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(limit)
        response.headers["X-RateLimit-Remaining"] = str(max(0, remaining))
        return response

    def _check(self, key: str, limit: int, window: int) -> tuple[bool, int, int]:
        redis_client = _get_redis()
        if redis_client is not None:
            try:
                now_bucket = int(time.time()) // window
                rkey = f"{key}:{now_bucket}"
                pipe = redis_client.pipeline()
                pipe.incr(rkey)
                pipe.expire(rkey, window + 5)
                count, _ = pipe.execute()
                remaining = limit - int(count)
                retry_after = window - (int(time.time()) % window)
                return int(count) <= limit, max(0, remaining), max(1, retry_after)
            except Exception:
                pass

        now = time.monotonic()
        cutoff = now - window
        with _lock:
            dq = _buckets[key]
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= limit:
                retry_after = max(1, int(window - (now - dq[0])))
                return False, 0, retry_after
            dq.append(now)
            return True, limit - len(dq), window
