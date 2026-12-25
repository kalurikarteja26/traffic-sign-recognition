"""
backend/middleware/compression.py

Pure-ASGI Brotli compression middleware (falls back to GZip when client does
not advertise `br`, skips tiny payloads and binary/media streams).
"""

import gzip
import brotli
from starlette.types import ASGIApp, Message, Receive, Scope, Send

COMPRESSIBLE_PREFIXES = (
    "application/json",
    "text/",
    "application/javascript",
    "application/xml",
    "image/svg+xml",
)


class BrotliMiddleware:
    def __init__(self, app: ASGIApp, minimum_size: int = 512, quality: int = 4):
        self.app = app
        self.minimum_size = minimum_size
        self.quality = quality

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers") or [])
        accept_encoding = headers.get(b"accept-encoding", b"").decode("latin-1").lower()
        use_br = "br" in accept_encoding
        use_gzip = not use_br and "gzip" in accept_encoding

        if not (use_br or use_gzip):
            await self.app(scope, receive, send)
            return

        start_message: Message | None = None
        body_parts: list[bytes] = []
        skip_compression = False

        async def send_wrapper(message: Message) -> None:
            nonlocal start_message, skip_compression

            if message["type"] == "http.response.start":
                raw_headers = list(message.get("headers") or [])
                hdr_map = {k.lower(): v.decode("latin-1").lower() for k, v in raw_headers}
                content_type = hdr_map.get(b"content-type", "")
                already_encoded = b"content-encoding" in hdr_map
                is_compressible = any(content_type.startswith(p) for p in COMPRESSIBLE_PREFIXES)
                if already_encoded or not is_compressible:
                    skip_compression = True
                    await send(message)
                else:
                    start_message = message
                return

            if message["type"] == "http.response.body":
                if skip_compression or start_message is None:
                    await send(message)
                    return

                chunk = message.get("body", b"")
                if chunk:
                    body_parts.append(chunk)

                more_body = message.get("more_body", False)
                if more_body:
                    return

                full_body = b"".join(body_parts)
                raw_headers = [
                    (k, v)
                    for (k, v) in (start_message.get("headers") or [])
                    if k.lower() != b"content-length"
                ]

                if len(full_body) >= self.minimum_size:
                    if use_br:
                        compressed = brotli.compress(full_body, quality=self.quality)
                        encoding = b"br"
                    else:
                        compressed = gzip.compress(full_body, compresslevel=5)
                        encoding = b"gzip"

                    if len(compressed) < len(full_body):
                        full_body = compressed
                        raw_headers.append((b"content-encoding", encoding))
                        raw_headers.append((b"vary", b"Accept-Encoding"))

                raw_headers.append((b"content-length", str(len(full_body)).encode("ascii")))
                start_message["headers"] = raw_headers
                await send(start_message)
                await send({"type": "http.response.body", "body": full_body, "more_body": False})
                return

            await send(message)

        await self.app(scope, receive, send_wrapper)
