import uvicorn
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.config import settings, SNAPSHOTS_DIR, CHALLANS_DIR
from backend.cache import get_cache_status
from backend.database import Base, engine, run_safe_schema_migrations
from backend.seed_data import seed_database
from backend.observability import ObservabilityMiddleware, get_latency_metrics
from backend.middleware.compression import BrotliMiddleware
from backend.middleware.rate_limit import RateLimitMiddleware
from backend.middleware.idempotency import IdempotencyMiddleware
from backend.routers import (
    auth, vehicles, challans, rules,
    vault, ai, dashboard, admin, navigation, jobs, ownership
)

# Initialize database schema, run safe column migrations, & seed initial RTO rules
Base.metadata.create_all(bind=engine)
run_safe_schema_migrations()
seed_database()

app = FastAPI(
    title="MyRoad Buddy — Road Safety Helper API",
    description="Simple, fast, secure road safety API for Indian drivers.",
    version="2.4.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Configuration (allows HttpOnly cookies with explicit origins when needed)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Production Middleware Stack (last added = outermost)
app.add_middleware(IdempotencyMiddleware)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(ObservabilityMiddleware)
app.add_middleware(BrotliMiddleware, minimum_size=512, quality=4)

# Mount Routers
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(vehicles.router, prefix=settings.API_V1_PREFIX)
app.include_router(challans.router, prefix=settings.API_V1_PREFIX)
app.include_router(rules.router, prefix=settings.API_V1_PREFIX)
app.include_router(vault.router, prefix=settings.API_V1_PREFIX)
app.include_router(ai.router, prefix=settings.API_V1_PREFIX)
app.include_router(dashboard.router, prefix=settings.API_V1_PREFIX)
app.include_router(admin.router, prefix=settings.API_V1_PREFIX)
app.include_router(navigation.router, prefix=settings.API_V1_PREFIX)
app.include_router(jobs.router, prefix=settings.API_V1_PREFIX)
app.include_router(ownership.router, prefix=settings.API_V1_PREFIX)

# Static file serving for snapshots and test sign images
app.mount("/static/snapshots", StaticFiles(directory=str(SNAPSHOTS_DIR)), name="snapshots")
app.mount("/static/challans", StaticFiles(directory=str(CHALLANS_DIR)), name="challans")

test_dataset_path = Path("dataset/Test")
if test_dataset_path.exists():
    app.mount("/static/signs", StaticFiles(directory=str(test_dataset_path)), name="signs")


@app.get("/")
def root():
    return {
        "platform": "MyRoad Buddy — Simple Road Safety & Car Helper",
        "status": "ONLINE",
        "api_docs": "/docs",
        "version": "2.4.0",
        "model": "Official Indian RTO 108-Class Network",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "MyRoad Buddy Core API",
        "cache": get_cache_status(),
    }


@app.get("/api/metrics")
def api_metrics():
    """Returns rolling p50/p95/p99 latency, error counts, and circuit breaker states."""
    return get_latency_metrics()


if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
