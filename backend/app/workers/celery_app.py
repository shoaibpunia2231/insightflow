"""
InsightFlow AI Platform — Celery App Initialization.

Configures Celery distributed task queue using Redis for brokers and results backend.
"""

from __future__ import annotations

import logging
from celery import Celery
from app.config import settings

logger = logging.getLogger(__name__)

# Initialize celery app instance
celery_app = Celery(
    "insightflow",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

# Apply settings updates
celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,                     # Re-run task if worker dies midway
    worker_prefetch_multiplier=1,            # Prefetch 1 task at a time for long tasks
    task_routes={
        "app.workers.tasks.process_document": {"queue": "documents"},
    },
)

# Autodiscover tasks from workers module
celery_app.autodiscover_tasks(["app.workers"])
