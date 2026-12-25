from fastapi import APIRouter, Depends, HTTPException
from backend.auth import get_current_admin, get_current_user
from backend.jobs import get_job, list_jobs
from backend.models import User

router = APIRouter(prefix="/jobs", tags=["Background Jobs"])


@router.get("")
def get_recent_jobs(admin_user: User = Depends(get_current_admin)):
    """Admin-only view of recent background jobs."""
    return list_jobs(limit=50)


@router.get("/{job_id}")
def get_job_status(job_id: str, current_user: User = Depends(get_current_user)):
    """Returns status and result for a queued background job."""
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    if job.get("user_id") not in (None, current_user.id) and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view this job.")
    return job
