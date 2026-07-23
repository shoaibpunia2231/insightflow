"""
InsightFlow AI Platform — AWS S3 Utility Layer.

Provides a thin, production-ready wrapper around ``boto3`` for
generating pre-signed URLs and performing basic object operations.
A module-level singleton client avoids repeated credential lookups.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import boto3
from botocore.config import Config as BotoConfig
from botocore.exceptions import ClientError

from app.config import settings

logger = logging.getLogger(__name__)

# ── Singleton client ─────────────────────────────────────────────────

_s3_client = None


def get_s3_client():
    """Return a shared ``boto3`` S3 client, creating it on first call.

    The client is configured with the credentials and region from
    :pydata:`app.config.settings`.
    """
    global _s3_client
    if _s3_client is None:
        _s3_client = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID or None,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY or None,
            region_name=settings.AWS_REGION,
            config=BotoConfig(
                signature_version="s3v4",
                retries={"max_attempts": 3, "mode": "adaptive"},
            ),
        )
        logger.info("S3 client initialised (region=%s).", settings.AWS_REGION)
    return _s3_client


# ── Pre-signed URLs ──────────────────────────────────────────────────

def generate_upload_url(
    key: str,
    content_type: str = "application/octet-stream",
    expires_in: int = 3600,
) -> str:
    """Generate a pre-signed **PUT** URL for client-side uploads.

    Args:
        key: S3 object key.
        content_type: Expected MIME type.
        expires_in: URL lifetime in seconds (default 1 h).

    Returns:
        Pre-signed URL string.

    Raises:
        ClientError: If AWS rejects the request.
    """
    client = get_s3_client()
    try:
        url: str = client.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": settings.S3_BUCKET_NAME,
                "Key": key,
                "ContentType": content_type,
            },
            ExpiresIn=expires_in,
        )
        logger.debug("Generated upload URL for key=%s (expires=%ds).", key, expires_in)
        return url
    except ClientError:
        logger.exception("Failed to generate upload URL for key=%s.", key)
        raise


def generate_download_url(key: str, expires_in: int = 3600) -> str:
    """Generate a pre-signed **GET** URL for client-side downloads.

    Args:
        key: S3 object key.
        expires_in: URL lifetime in seconds (default 1 h).

    Returns:
        Pre-signed URL string.
    """
    client = get_s3_client()
    try:
        url: str = client.generate_presigned_url(
            ClientMethod="get_object",
            Params={"Bucket": settings.S3_BUCKET_NAME, "Key": key},
            ExpiresIn=expires_in,
        )
        logger.debug("Generated download URL for key=%s.", key)
        return url
    except ClientError:
        logger.exception("Failed to generate download URL for key=%s.", key)
        raise


# ── Object operations ────────────────────────────────────────────────

def download_file(key: str, destination: str | Path) -> Path:
    """Download an S3 object to a local file.

    Args:
        key: S3 object key.
        destination: Local filesystem path.

    Returns:
        Resolved :class:`Path` of the downloaded file.
    """
    dest = Path(destination)
    dest.parent.mkdir(parents=True, exist_ok=True)

    # Local fallback for dev environment
    parts = key.split("/")
    if len(parts) >= 3:
        file_id = parts[-2]
        local_src = Path(f"uploads/{file_id}")
        if local_src.exists():
            import shutil
            shutil.copy(str(local_src), str(dest))
            logger.info("Local fallback: copied %s → %s", local_src, dest)
            return dest

    client = get_s3_client()
    try:
        client.download_file(settings.S3_BUCKET_NAME, key, str(dest))
        logger.info("Downloaded s3://%s/%s → %s.", settings.S3_BUCKET_NAME, key, dest)
        return dest
    except ClientError:
        logger.exception("Failed to download key=%s.", key)
        raise


def upload_file(
    local_path: str | Path,
    key: str,
    content_type: str = "application/octet-stream",
    extra_args: dict[str, Any] | None = None,
) -> str:
    """Upload a local file to S3.

    Args:
        local_path: Path to the file on disk.
        key: Target S3 object key.
        content_type: MIME type for the upload.
        extra_args: Additional parameters forwarded to ``upload_file``.

    Returns:
        The S3 key of the uploaded object.
    """
    client = get_s3_client()
    params: dict[str, Any] = {"ContentType": content_type}
    if extra_args:
        params.update(extra_args)

    try:
        client.upload_file(
            Filename=str(local_path),
            Bucket=settings.S3_BUCKET_NAME,
            Key=key,
            ExtraArgs=params,
        )
        logger.info("Uploaded %s → s3://%s/%s.", local_path, settings.S3_BUCKET_NAME, key)
        return key
    except ClientError:
        logger.exception("Failed to upload %s to key=%s.", local_path, key)
        raise


def delete_file(key: str) -> None:
    """Delete an object from S3.

    Args:
        key: S3 object key to remove.
    """
    client = get_s3_client()
    try:
        client.delete_object(Bucket=settings.S3_BUCKET_NAME, Key=key)
        logger.info("Deleted s3://%s/%s.", settings.S3_BUCKET_NAME, key)
    except ClientError:
        logger.exception("Failed to delete key=%s.", key)
        raise
