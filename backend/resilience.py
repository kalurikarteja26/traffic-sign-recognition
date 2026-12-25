"""
backend/resilience.py

Thread-safe Circuit Breaker (CLOSED -> OPEN -> HALF_OPEN) so a failing external
dependency (AI worker, maps API, remote service) degrades gracefully instead of
taking down every request.
"""

import threading
import time
from typing import Any, Callable, TypeVar

T = TypeVar("T")


class CircuitBreakerOpenError(RuntimeError):
    """Raised when a call is blocked because the circuit breaker is OPEN."""


class CircuitBreaker:
    def __init__(
        self,
        name: str,
        failure_threshold: int = 3,
        recovery_timeout_seconds: float = 30.0,
    ):
        self.name = name
        self.failure_threshold = failure_threshold
        self.recovery_timeout_seconds = recovery_timeout_seconds
        self._lock = threading.Lock()
        self._state = "CLOSED"
        self._failure_count = 0
        self._opened_at = 0.0

    @property
    def state(self) -> str:
        with self._lock:
            if self._state == "OPEN" and (time.monotonic() - self._opened_at) >= self.recovery_timeout_seconds:
                self._state = "HALF_OPEN"
            return self._state

    def status(self) -> dict[str, Any]:
        st = self.state
        with self._lock:
            return {
                "name": self.name,
                "state": st,
                "failure_count": self._failure_count,
                "failure_threshold": self.failure_threshold,
                "recovery_timeout_seconds": self.recovery_timeout_seconds,
            }

    def call(self, fn: Callable[..., T], *args: Any, **kwargs: Any) -> T:
        st = self.state
        if st == "OPEN":
            raise CircuitBreakerOpenError(
                f"Circuit breaker '{self.name}' is OPEN; failing fast to protect the service."
            )

        try:
            result = fn(*args, **kwargs)
        except Exception:
            with self._lock:
                self._failure_count += 1
                if self._failure_count >= self.failure_threshold or self._state == "HALF_OPEN":
                    self._state = "OPEN"
                    self._opened_at = time.monotonic()
            raise

        with self._lock:
            self._failure_count = 0
            self._state = "CLOSED"
        return result


# Shared breakers for key subsystems
ai_inference_breaker = CircuitBreaker("ai_inference", failure_threshold=4, recovery_timeout_seconds=20.0)
external_api_breaker = CircuitBreaker("external_api", failure_threshold=3, recovery_timeout_seconds=30.0)
