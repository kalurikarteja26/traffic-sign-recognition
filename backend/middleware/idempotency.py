"""
backend/middleware/idempotency.py

Ensures mutating POST requests carrying an `Idempotency-Key` header execute
exactly once. Duplicate retries return the original cached status & body with
`X-Idempotent-Replay: true` (backed by Redis with in-memory fallback).
"""

import json
import threading
import time
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from backend.cache import _get_redis

_lock = threading.Lock()
_store: dict[str, tuple[float, int, str, str]] = {}
TTL_SECONDS = 86400  # 24 hours


class IdempotencyMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.method != "POST":
            return await call_next(request)

        idem_key = request.headers.get("idempotency-key", "").strip()
        if not idem_key or len(idem_key) > 128:
            return await call_next(request)

        auth_sig = request.headers.get("authorization", "")[-16:]
        cache_key = f"idem:{request.url.path}:{auth_sig}:{idem_key}"

        hit = self._get(cache_key)
        if hit is not None:
            status_code, content_type, body_text = hit
            return Response(
                content=body_text.encode("utf-8"),
                status_code=status_code,
                media_type=content_type.split(";")[0] if content_type else "application/json",
                headers={"X-Idempotent-Replay": "true"},
            )

        response = await call_next(request)

        # Store successful or deterministic client-error JSON responses
        content_type = response.headers.get("content-type", "")
        if response.status_code < 500 and "application/json" in content_type:
            body_bytes = b""
            async for chunk in response.body_iterator:
                body_bytes += chunk
            body_text = body_bytes.decode("utf-8", errors="replace")
            self._set(cache_key, response.status_code, content_type, body_text)
            headers = dict(response.headers)
            headers.pop("content-length", None)
            headers["X-Idempotent-Replay"] = "false"
            return Response(
                content=body_bytes,
                status_code=response.status_code,
                headers=headers,
                media_type=content_type.split(";")[0],
            )

        return response

    def _get(self, key: str):
        client = _get_redis()
        if client is not None:
            try:
                raw = client.get(key)
                if raw:
                    data = json.loads(raw)
                    return int(data["status"]), str(data["content_type"]), str(data["body"])
            except Exception:
                pass
        now = time.monotonic()
        with _lock:
            entry = _store.get(key)
            if not entry:
                return None
            exp, status_code, ctype, body = entry
            if exp <= now:
                _store.pop(key, None)
                return None
            return status_code, ctype, body

    def _set(self, key: str, status_code: int, content_type: str, body: str) -> None:
        client = _get_redis()
        if client is not None:
            try:
                client.setex(
                    key,
                    TTL_SECONDS,
                    json.dumps({"status": status_code, "content_type": content_type, "body": body}),
                )
                return
            except Exception:
                pass
        with _lock:
            if len(_store) > 1000:
                _store.pop(next(iter(_store)), None)
            _store[key] = (time.monotonic() + TTL_SECONDS, status_code, content_type, body)
