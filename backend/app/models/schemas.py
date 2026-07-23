"""
InsightFlow AI Platform — Pydantic v2 Request / Response Schemas.

Every model used for API serialization lives here so that routers
stay thin and validation logic is centralised.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field, model_validator


# ── Enums ────────────────────────────────────────────────────────────

class FileStatus(str, Enum):
    """Document processing lifecycle states."""

    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class TaskState(str, Enum):
    """Celery task states exposed to the client."""

    PENDING = "PENDING"
    STARTED = "STARTED"
    SUCCESS = "SUCCESS"
    FAILURE = "FAILURE"
    RETRY = "RETRY"


# ── Shared / Reusable ───────────────────────────────────────────────

class Source(BaseModel):
    """A source reference returned alongside RAG answers."""

    document_id: str = Field(..., description="Originating document identifier.")
    chunk_index: int = Field(..., ge=0, description="Zero-based chunk position.")
    text: str = Field(..., description="Relevant text excerpt.")
    score: float = Field(..., ge=0.0, le=1.0, description="Similarity score.")

    model_config = {"from_attributes": True}


class ErrorResponse(BaseModel):
    """Standardised error envelope."""

    detail: str = Field(..., description="Human-readable error message.")
    code: str = Field(default="INTERNAL_ERROR", description="Machine-readable error code.")
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"from_attributes": True}


# ── Upload ───────────────────────────────────────────────────────────

class UploadRequest(BaseModel):
    """Request a pre-signed S3 upload URL."""

    filename: str = Field(..., min_length=1, max_length=255, description="Original file name.")
    content_type: str = Field(..., description="MIME type, e.g. 'text/csv'.")
    file_size: int = Field(..., gt=0, description="File size in bytes.")

    model_config = {"from_attributes": True}


class UploadResponse(BaseModel):
    """Pre-signed URL and metadata returned to the client."""

    upload_url: str = Field(..., description="Pre-signed PUT URL.")
    file_id: str = Field(..., description="Server-assigned file identifier.")
    s3_key: str = Field(..., description="Object key in the S3 bucket.")
    expires_in: int = Field(default=3600, description="URL expiry in seconds.")

    model_config = {"from_attributes": True}


class FileInfo(BaseModel):
    """Metadata for a stored file."""

    file_id: str
    filename: str
    content_type: str
    file_size: int
    status: FileStatus = FileStatus.PENDING
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)
    s3_key: str = ""

    model_config = {"from_attributes": True}


# ── Processing ───────────────────────────────────────────────────────

class ProcessRequest(BaseModel):
    """Trigger asynchronous document processing."""

    document_id: str = Field(..., description="File identifier from the upload step.")
    s3_key: str = Field(..., description="S3 object key to retrieve.")
    file_type: str = Field(..., description="Original file type (used to choose parser).")

    model_config = {"from_attributes": True}


class ProcessResponse(BaseModel):
    """Acknowledgement that a processing task was enqueued."""

    task_id: str = Field(..., description="Celery task identifier.")
    status: str = Field(..., description="Queue status.")

    model_config = {"from_attributes": True}


class TaskStatusResponse(BaseModel):
    """Current state of an asynchronous task."""

    task_id: str
    status: TaskState
    progress: float = Field(default=0.0, ge=0.0, le=100.0, description="Percentage complete.")
    result: dict[str, Any] | None = None
    error: str | None = None

    model_config = {"from_attributes": True}


# ── Analytics ────────────────────────────────────────────────────────

class StatisticalSummary(BaseModel):
    """Descriptive statistics for a single column."""

    column: str
    count: int
    mean: float | None = None
    std: float | None = None
    min: float | None = None
    max: float | None = None
    median: float | None = None
    q25: float | None = None
    q75: float | None = None
    missing: int = 0
    dtype: str = "unknown"

    model_config = {"from_attributes": True}


class ChartData(BaseModel):
    """Generic chart payload for the frontend visualisation layer."""

    chartType: str = Field(..., description="E.g. 'bar', 'line', 'scatter', 'area'.")
    title: str = ""
    data: list[dict[str, Any]] = Field(default_factory=list)
    xKey: str = ""
    yKeys: list[str] = Field(default_factory=list)
    colors: list[str] | None = None

    model_config = {"from_attributes": True}


class CorrelationResult(BaseModel):
    """Pairwise correlation entry."""

    column_a: str
    column_b: str
    correlation: float

    model_config = {"from_attributes": True}


class TrendResult(BaseModel):
    """Linear-regression trend for a numeric column."""

    column: str
    slope: float
    intercept: float
    r_squared: float
    trend_direction: str = Field(..., description="'increasing', 'decreasing', or 'stable'.")

    model_config = {"from_attributes": True}


class AnomalyResult(BaseModel):
    """Detected anomalies using the IQR method."""

    column: str
    anomaly_count: int
    lower_bound: float
    upper_bound: float
    anomaly_indices: list[int] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class AnalyticsResponse(BaseModel):
    """Full analytics report for a processed file."""

    file_id: str
    filename: str
    row_count: int = 0
    column_count: int = 0
    statistics: list[StatisticalSummary] = Field(default_factory=list)
    correlations: list[CorrelationResult] = Field(default_factory=list)
    missing_values: dict[str, int] = Field(default_factory=dict)
    trends: list[TrendResult] = Field(default_factory=list)
    anomalies: list[AnomalyResult] = Field(default_factory=list)
    charts: list[ChartData] = Field(default_factory=list)
    generated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"from_attributes": True}


# ── Chat / RAG ───────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    """User query for the RAG-powered chat endpoint."""

    query: str = Field(..., min_length=1, max_length=4096, description="User question.")
    conversation_id: str | None = Field(default=None, description="Conversation thread ID.")
    file_ids: list[str] = Field(default_factory=list, description="Scope to specific files.")
    top_k: int = Field(default=5, ge=1, le=20, description="Number of context chunks.")
    temperature: float = Field(default=0.3, ge=0.0, le=2.0, description="LLM temperature.")

    model_config = {"from_attributes": True}

    @model_validator(mode="after")
    def _validate_query_not_blank(self) -> "ChatRequest":
        if not self.query.strip():
            raise ValueError("Query must not be blank.")
        return self


class ChatResponse(BaseModel):
    """Non-streaming chat response (used for history replay)."""

    conversation_id: str
    answer: str
    sources: list[Source] = Field(default_factory=list)
    model: str = ""
    usage: dict[str, int] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"from_attributes": True}


class ChatHistoryEntry(BaseModel):
    """Single turn in a conversation."""

    role: str = Field(..., description="'user' or 'assistant'.")
    content: str
    sources: list[Source] = Field(default_factory=list)
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"from_attributes": True}


# ── Health ───────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    """System health check payload."""

    status: str = "healthy"
    version: str = "1.0.0"
    uptime_seconds: float = 0.0
    cpu_percent: float = 0.0
    memory_percent: float = 0.0
    disk_percent: float = 0.0
    services: dict[str, str] = Field(default_factory=dict)
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"from_attributes": True}
