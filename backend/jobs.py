"""
backend/jobs.py

Lightweight background job queue backed by Redis when available, with a
thread-pool fallback for local single-node runs. Moves heavy work (dashcam video
analysis, DB backups, batch reports) off HTTP request threads so users never wait.
"""

import json
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Callable, Optional

from backend.cache import _get_redis

_executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="myroad-job")
_lock = threading.Lock()
_jobs: dict[str, dict[str, Any]] = {}


def _save_job(record: dict[str, Any]) -> None:
    job_id = record["job_id"]
    with _lock:
        _jobs[job_id] = record
        if len(_jobs) > 500:
            oldest = next(iter(_jobs))
            _jobs.pop(oldest, None)

    client = _get_redis()
    if client is not None:
        try:
            client.setex(f"job:{job_id}", 3600, json.dumps(record, default=str))
        except Exception:
            pass


def get_job(job_id: str) -> Optional[dict[str, Any]]:
    client = _get_redis()
    if client is not None:
        try:
            raw = client.get(f"job:{job_id}")
            if raw:
                return json.loads(raw)
        except Exception:
            pass
    with _lock:
        return _jobs.get(job_id)


def list_jobs(limit: int = 25) -> list[dict[str, Any]]:
    with _lock:
        items = list(_jobs.values())
    items.sort(key=lambda j: j.get("created_at", 0), reverse=True)
    return items[:limit]


def enqueue_job(
    job_type: str,
    fn: Callable[..., Any],
    *args: Any,
    user_id: Optional[int] = None,
    **kwargs: Any,
) -> dict[str, Any]:
    """Enqueues work asynchronously and returns a job record immediately."""
    job_id = str(uuid.uuid4())
    record: dict[str, Any] = {
        "job_id": job_id,
        "type": job_type,
        "user_id": user_id,
        "status": "queued",
        "created_at": time.time(),
        "started_at": None,
        "finished_at": None,
        "result": None,
        "error": None,
    }
    _save_job(record)

    def _runner():
        record["status"] = "running"
        record["started_at"] = time.time()
        _save_job(record)
        try:
            res = fn(*args, **kwargs)
            record["status"] = "completed"
            record["result"] = res
        except Exception as exc:
            record["status"] = "failed"
            record["error"] = str(exc)
        finally:
            record["finished_at"] = time.time()
            _save_job(record)

    _executor.submit(_runner)
    return record
