"""
InsightFlow AI Platform — Health Check Router.

Exposes server diagnostics, container loads, queue metrics, and database access
probes for monitoring dashboards and cluster managers.
"""

from __future__ import annotations

import logging
import os
import time
from typing import Any

import psutil
from fastapi import APIRouter, status

from app.models.schemas import HealthResponse

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=HealthResponse, summary="Get full system diagnostics")
async def get_system_health() -> HealthResponse:
    """Compute and return CPU load, physical RAM consumption, disk space, and Celery queue sizes."""
    try:
        from app.main import get_start_time
        uptime = time.time() - get_start_time()
    except Exception:
        uptime = 0.0

    # Gather system metrics
    cpu_percent = psutil.cpu_percent(interval=None)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage("/")

    # Check Celery broker status & queue lengths
    active_workers = 0
    queue_length = 0
    try:
        from app.workers.celery_app import celery_app
        inspector = celery_app.control.inspect()
        stats = inspector.stats()
        if stats:
            active_workers = len(stats)
        
        # Estimate queue length by querying Redis directly if accessible
        import redis
        from app.config import settings
        
        r = redis.Redis.from_url(settings.CELERY_BROKER_URL)
        # Check standard Celery queues length (default is 'celery')
        queue_length = r.llen("celery") + r.llen("documents") + r.llen("embeddings")
    except Exception as exc:
        logger.warning("Could not read Celery/Redis status: %s", exc)

    # Estimate S3/Storage utilization (mocked for simplicity or calculated from directory sizes)
    storage_used = disk.used

    return HealthResponse(
        status="healthy",
        version="1.0.0",
        uptime=uptime,
        queue_length=queue_length,
        active_workers=active_workers,
        storage_used=storage_used,
        cpu_usage=cpu_percent,
        memory_usage=memory.percent,
        disk_usage=disk.percent,
    )


@router.get("/ping", summary="Ping the server")
async def ping() -> dict[str, str]:
    """Extremely lightweight keep-alive heartbeat probe."""
    return {"message": "pong"}
