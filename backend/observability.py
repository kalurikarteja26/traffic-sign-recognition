"""
backend/observability.py

Production observability layer:
- Structured JSON request logging with request_id & duration_ms
- OpenTelemetry tracing spans (exports X-Trace-Id header on every response)
- Server-side API request timeout protection (504 Gateway Timeout)
- Rolling p50 / p95 / p99 API latency metrics per endpoint
"""

import asyncio
import json
import logging
import math
import threading
import time
import uuid
from collections import defaultdict, deque
from typing import Any

from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from backend.config import settings
from backend.resilience import ai_inference_breaker, external_api_breaker

# ── Structured JSON Logger ───────────────────────────────────────────────────
class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "ts": self.formatTime(record, datefmt="%Y-%m-%dT%H:%M:%S%z"),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        extra_fields = getattr(record, "structured", None)
        if isinstance(extra_fields, dict):
            payload.update(extra_fields)
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, default=str)


def _setup_logger() -> logging.Logger:
    log = logging.getLogger("myroad.api")
    if not log.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(JsonFormatter())
        log.addHandler(handler)
        log.setLevel(logging.INFO)
        log.propagate = False
    return log


logger = _setup_logger()

# ── OpenTelemetry Tracer Setup ───────────────────────────────────────────────
def _setup_tracer():
    provider = TracerProvider(
        resource=Resource.create({"service.name": "myroad-buddy-api", "service.version": "2.4.0"})
    )
    trace.set_tracer_provider(provider)
    return trace.get_tracer("myroad.buddy.http")


tracer = _setup_tracer()

# ── Rolling Latency Store for p50 / p95 / p99 ────────────────────────────────
_metrics_lock = threading.Lock()
_latencies: dict[str, deque[float]] = defaultdict(lambda: deque(maxlen=500))
_counts: dict[str, int] = defaultdict(int)
_errors: dict[str, int] = defaultdict(int)


def _percentile(sorted_vals: list[float], pct: float) -> float:
    if not sorted_vals:
        return 0.0
    idx = max(0, min(len(sorted_vals) - 1, math.ceil((pct / 100.0) * len(sorted_vals)) - 1))
    return round(sorted_vals[idx], 2)


def record_metric(route_key: str, duration_ms: float, status_code: int) -> None:
    with _metrics_lock:
        _counts[route_key] += 1
        _latencies[route_key].append(duration_ms)
        if status_code >= 500:
            _errors[route_key] += 1


def get_latency_metrics() -> dict[str, Any]:
    with _metrics_lock:
        routes: dict[str, Any] = {}
        all_samples: list[float] = []
        total_reqs = 0
        total_errs = 0
        for key, dq in _latencies.items():
            samples = sorted(dq)
            all_samples.extend(samples)
            cnt = _counts[key]
            err = _errors[key]
            total_reqs += cnt
            total_errs += err
            routes[key] = {
                "count": cnt,
                "errors": err,
                "p50_ms": _percentile(samples, 50),
                "p95_ms": _percentile(samples, 95),
                "p99_ms": _percentile(samples, 99),
            }
        all_samples.sort()
        return {
            "total_requests": total_reqs,
            "total_5xx_errors": total_errs,
            "global_p50_ms": _percentile(all_samples, 50),
            "global_p95_ms": _percentile(all_samples, 95),
            "global_p99_ms": _percentile(all_samples, 99),
            "circuit_breakers": [
                ai_inference_breaker.status(),
                external_api_breaker.status(),
            ],
            "routes": routes,
        }


def _normalize_route_key(method: str, path: str) -> str:
    parts = []
    for seg in path.split("/"):
        if seg.isdigit():
            parts.append("{id}")
        else:
            parts.append(seg)
    return f"{method} {'/'.join(parts)}"


class ObservabilityMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request_id = request.headers.get("x-request-id") or str(uuid.uuid4())
        start = time.perf_counter()

        with tracer.start_as_current_span(f"{request.method} {request.url.path}") as span:
            span_ctx = span.get_span_context()
            trace_id = format(span_ctx.trace_id, "032x") if span_ctx.trace_id else request_id.replace("-", "")
            span.set_attribute("http.method", request.method)
            span.set_attribute("http.target", request.url.path)
            span.set_attribute("request.id", request_id)

            try:
                response = await asyncio.wait_for(
                    call_next(request),
                    timeout=settings.REQUEST_TIMEOUT_SECONDS,
                )
            except asyncio.TimeoutError:
                duration_ms = round((time.perf_counter() - start) * 1000.0, 2)
                route_key = _normalize_route_key(request.method, request.url.path)
                record_metric(route_key, duration_ms, 504)
                span.set_attribute("http.status_code", 504)
                logger.warning(
                    "request_timeout",
                    extra={
                        "structured": {
                            "request_id": request_id,
                            "trace_id": trace_id,
                            "method": request.method,
                            "path": request.url.path,
                            "status": 504,
                            "duration_ms": duration_ms,
                        }
                    },
                )
                return JSONResponse(
                    status_code=504,
                    content={"detail": "Request timed out. Please try again."},
                    headers={"X-Request-Id": request_id, "X-Trace-Id": trace_id},
                )

            duration_ms = round((time.perf_counter() - start) * 1000.0, 2)
            route_key = _normalize_route_key(request.method, request.url.path)
            record_metric(route_key, duration_ms, response.status_code)
            span.set_attribute("http.status_code", response.status_code)

            response.headers["X-Request-Id"] = request_id
            response.headers["X-Trace-Id"] = trace_id
            response.headers["X-Response-Time-Ms"] = str(duration_ms)

            # Security headers on every response
            response.headers.setdefault("X-Content-Type-Options", "nosniff")
            response.headers.setdefault("X-Frame-Options", "DENY")
            response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")

            if not request.url.path.startswith("/static/"):
                logger.info(
                    "http_request",
                    extra={
                        "structured": {
                            "request_id": request_id,
                            "trace_id": trace_id,
                            "method": request.method,
                            "path": request.url.path,
                            "status": response.status_code,
                            "duration_ms": duration_ms,
                        }
                    },
                )
            return response
