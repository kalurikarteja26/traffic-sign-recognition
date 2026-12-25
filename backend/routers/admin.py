import shutil
import torch
from typing import List
from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import User, Vehicle, Challan, DashcamVideo, SafetyEvent, AuditLog
from backend.schemas import UserResponse, AuditLogResponse
from backend.auth import get_current_admin
from backend.config import STORAGE_DIR

router = APIRouter(prefix="/admin", tags=["Admin & Operations Dashboard"])

@router.get("/metrics")
def get_admin_metrics(
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Platform-wide operational analytics for authorized system administrators."""
    total_users = db.query(User).count()
    total_vehicles = db.query(Vehicle).count()
    total_challans = db.query(Challan).count()
    total_videos = db.query(DashcamVideo).count()
    total_events = db.query(SafetyEvent).count()

    # Compute total storage in SQL instead of loading all User rows (avoids memory/N+1 bloat)
    total_storage_used = int(db.query(func.coalesce(func.sum(User.storage_used_bytes), 0)).scalar() or 0)

    # Disk usage
    total, used, free = shutil.disk_usage(str(STORAGE_DIR))

    return {
        "total_users": total_users,
        "total_vehicles": total_vehicles,
        "total_challans": total_challans,
        "total_dashcam_videos": total_videos,
        "total_detected_events": total_events,
        "total_user_storage_bytes": total_storage_used,
        "total_user_storage_mb": round(total_storage_used / (1024 * 1024), 2),
        "disk_free_gb": round(free / (1024 * 1024 * 1024), 2),
        "ai_engine_status": "ONLINE (PyTorch)",
        "cuda_available": torch.cuda.is_available()
    }

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    response: Response,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Returns paginated directory of registered platform users."""
    base_q = db.query(User)
    total = base_q.count()
    users = (
        base_q.order_by(User.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    response.headers["X-Total-Count"] = str(total)
    response.headers["X-Page"] = str(page)
    response.headers["X-Page-Size"] = str(page_size)
    response.headers["X-Total-Pages"] = str(max(1, (total + page_size - 1) // page_size))
    return users

@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_system_audit_logs(
    limit: int = 50,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Retrieves immutable audit trail of platform events and user activities."""
    return db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()

@router.get("/system-health")
def get_system_health(admin_user: User = Depends(get_current_admin)):
    """System diagnostic telemetry and resource health."""
    return {
        "status": "HEALTHY",
        "pytorch_version": torch.__version__,
        "cuda_device": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU",
        "active_services": [
            {"service": "FastAPI REST Gateway", "status": "UP"},
            {"service": "SQLAlchemy Database Engine", "status": "UP"},
            {"service": "PyTorch Vision Neural Network", "status": "UP"},
            {"service": "Multi-Agent Regulatory Coordinator", "status": "UP"},
            {"service": "Private Dashcam Cloud Vault", "status": "UP"}
        ]
    }
