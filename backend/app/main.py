"""
InsightFlow AI Platform — FastAPI Application Entrypoint.

Creates the ASGI application, registers middleware, mounts all
routers under ``/api/v1``, and exposes a root health-check.
"""

from __future__ import annotations

import logging
import time
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings

logger = logging.getLogger(__name__)

# ── Lifespan ─────────────────────────────────────────────────────────

_start_time: float = 0.0


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan handler.

    Runs startup logic before ``yield`` and teardown logic after.
    """
    global _start_time
    _start_time = time.time()

    logging.basicConfig(
        level=logging.DEBUG if settings.DEBUG else logging.INFO,
        format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    )
    logger.info("🚀  %s starting up …", settings.APP_NAME)
    logger.info("   Debug mode : %s", settings.DEBUG)
    logger.info("   CORS origins: %s", settings.CORS_ORIGINS)

    yield  # ← application is running

    elapsed = time.time() - _start_time
    logger.info("🛑  %s shutting down after %.1f s.", settings.APP_NAME, elapsed)


def get_start_time() -> float:
    """Return the UNIX timestamp when the app started."""
    return _start_time


# ── App factory ──────────────────────────────────────────────────────

app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "AI-powered document analysis platform with RAG chat, "
        "automated analytics, and intelligent insights."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# ── Middleware ────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log every inbound request and its response time."""
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000
    logger.debug(
        "%s %s → %d (%.1f ms)",
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


# ── Routers ──────────────────────────────────────────────────────────

from app.routers import analytics, chat, health, upload  # noqa: E402

app.include_router(upload.router, prefix="/api/v1/upload", tags=["Upload"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Chat"])
app.include_router(health.router, prefix="/api/v1/health", tags=["Health"])


# ── Root health-check ────────────────────────────────────────────────

@app.get("/", tags=["Root"], summary="Root health check")
async def root() -> dict[str, str]:
    """Minimal health probe for load-balancers and uptime monitors."""
    return {"status": "ok", "app": settings.APP_NAME, "version": "1.0.0"}


# ── Global exception handler ────────────────────────────────────────

@app.exception_handler(Exception)
async def _global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catch-all handler to return a consistent JSON error envelope."""
    logger.exception("Unhandled exception on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An internal server error occurred.",
            "code": "INTERNAL_ERROR",
        },
    )
