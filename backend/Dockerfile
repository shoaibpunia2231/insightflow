# Multi-stage Dockerfile for FastAPI Python Backend

# ── Stage 1: Build dependencies ──
FROM python:3.11-slim AS builder

WORKDIR /build

# Install compilation tools if any libraries need compiling
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Install dependencies into a virtual environment or directly to user site packages
RUN pip install --no-cache-dir --user -r requirements.txt

# ── Stage 2: Runtime image ──
FROM python:3.11-slim AS runtime

WORKDIR /app

RUN adduser --disabled-password --no-create-home appuser

# Copy installed site-packages from builder
COPY --from=builder /root/.local /home/appuser/.local
COPY ./app ./app

# Add local path to environment
ENV PATH=/home/appuser/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1

# Expose port and run as non-root user
EXPOSE 8000
USER appuser

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
