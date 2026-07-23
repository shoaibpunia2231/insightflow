"""
InsightFlow AI Platform — Upload Router.

Manages direct client-to-S3 file uploads via presigned URLs and triggers
asynchronous document processing via Celery.
"""

from __future__ import annotations

import logging
from typing import Any
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status

from app.models.schemas import (
    FileInfo,
    FileStatus,
    ProcessRequest,
    ProcessResponse,
    TaskStatusResponse,
    UploadRequest,
    UploadResponse,
)
from app.utils.auth import CurrentUser, get_current_user
from app.utils.s3 import generate_upload_url, generate_download_url
from app.workers.tasks import process_document
from celery.result import AsyncResult

logger = logging.getLogger(__name__)
router = APIRouter()

# In-memory mock storage for tracking file records (in a real app, this is database)
_mock_files_db: dict[str, dict[str, Any]] = {}


@router.post("/", response_model=UploadResponse, summary="Get presigned S3 upload URL")
async def create_presigned_upload(
    request: UploadRequest,
    user: CurrentUser = Depends(get_current_user),
) -> UploadResponse:
    """Generate a presigned PUT URL for uploading a document directly to S3.

    The client will upload the file directly to the returned S3 URL using HTTP PUT.
    """
    file_id = str(uuid4())
    s3_key = f"uploads/{user.user_id}/{file_id}/{request.filename}"

    try:
        from app.config import settings
        if not settings.AWS_ACCESS_KEY_ID or "mock" in settings.AWS_ACCESS_KEY_ID.lower():
            presigned = f"http://localhost:8000/api/v1/upload/file/{file_id}"
        else:
            presigned = generate_upload_url(
                key=s3_key,
                content_type=request.content_type,
                expires_in=3600
            )
        
        # Save placeholder record to mock DB
        import datetime
        file_info = {
            "file_id": file_id,
            "filename": request.filename,
            "content_type": request.content_type,
            "file_size": request.file_size,
            "status": FileStatus.PENDING,
            "s3_key": s3_key,
            "user_id": user.user_id,
            "created_at": datetime.datetime.utcnow().isoformat(),
        }
        _mock_files_db[file_id] = file_info

        return UploadResponse(
            upload_url=presigned,
            file_id=file_id,
            s3_key=s3_key,
            expires_in=3600,
        )
    except Exception as exc:
        logger.error("Failed to generate upload URL: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not generate upload URL.",
        ) from exc


@router.post("/process", response_model=ProcessResponse, summary="Trigger document processing")
async def trigger_processing(
    request: ProcessRequest,
    user: CurrentUser = Depends(get_current_user),
) -> ProcessResponse:
    """Asynchronously parses, chunks, embeds, and indexes an uploaded file.

    Fails if the file has not been registered or uploaded yet.
    """
    file_info = _mock_files_db.get(request.document_id)
    if not file_info or file_info["user_id"] != user.user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied.",
        )

    file_info["status"] = FileStatus.PROCESSING

    try:
        # Dispatch Celery task
        task = process_document.delay(
            document_id=request.document_id,
            s3_key=request.s3_key,
            file_type=request.file_type.value if hasattr(request.file_type, "value") else str(request.file_type),
            user_id=user.user_id,
        )
        file_info["task_id"] = task.id

        return ProcessResponse(task_id=task.id, status="queued")
    except Exception as exc:
        logger.error("Failed to dispatch Celery processing task: %s", exc)
        file_info["status"] = FileStatus.FAILED
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to queue document processing.",
        ) from exc


@router.get("/status/{task_id}", response_model=TaskStatusResponse, summary="Check processing status")
async def check_status(
    task_id: str,
    user: CurrentUser = Depends(get_current_user),
) -> TaskStatusResponse:
    """Get the current progress or status of a Celery document processing task."""
    try:
        res = AsyncResult(task_id)
        state = res.state
        result_payload = None
        progress = 0.0

        if state == "SUCCESS":
            result_payload = res.result
            progress = 1.0
            # Update status in mock DB if we find the matching file
            for file_id, info in _mock_files_db.items():
                if info.get("task_id") == task_id:
                    info["status"] = FileStatus.COMPLETED
                    break
        elif state == "FAILURE":
            progress = 1.0
            for file_id, info in _mock_files_db.items():
                if info.get("task_id") == task_id:
                    info["status"] = FileStatus.FAILED
                    break
        elif state == "PROGRESS":
            info = res.info or {}
            progress = info.get("progress", 0.0)

        return TaskStatusResponse(
            task_id=task_id,
            status=state,
            result=result_payload,
            progress=progress,
        )
    except Exception as exc:
        logger.error("Failed to check Celery task status: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not retrieve task status.",
        ) from exc


@router.get("/files", response_model=list[FileInfo], summary="List uploaded files")
async def list_files(
    user: CurrentUser = Depends(get_current_user),
) -> list[FileInfo]:
    """Retrieve all document records uploaded by the current user."""
    user_files = [
        FileInfo(
            file_id=info["file_id"],
            filename=info["filename"],
            content_type=info["content_type"],
            file_size=info["file_size"],
            status=info["status"],
            s3_key=info["s3_key"],
        )
        for info in _mock_files_db.values()
        if info["user_id"] == user.user_id
    ]
    return user_files


@router.delete("/{file_id}", summary="Delete an uploaded file")
async def delete_file(
    file_id: str,
    user: CurrentUser = Depends(get_current_user),
) -> dict[str, str]:
    """Remove a file record, its S3 object, and its Pinecone vectors."""
    file_info = _mock_files_db.get(file_id)
    if not file_info or file_info["user_id"] != user.user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied.",
        )

    # In a real app, we would:
    # 1. delete from S3
    # 2. delete vectors from Pinecone
    # 3. delete from Database
    # Let's perform S3 and Pinecone deletion as helper functions (mocked or real)
    try:
        from app.utils.s3 import delete_file as s3_delete
        s3_delete(file_info["s3_key"])
    except Exception as exc:
        logger.warning("Could not delete object from S3: %s", exc)

    try:
        from app.services.embeddings import delete_document_embeddings
        delete_document_embeddings(file_id)
    except Exception as exc:
        logger.warning("Could not delete vectors from Pinecone: %s", exc)

    _mock_files_db.pop(file_id, None)
    return {"message": "Document deleted successfully.", "file_id": file_id}


from fastapi import Request

@router.put("/file/{file_id}", summary="Local upload fallback")
async def local_upload_file(
    file_id: str,
    request: Request,
) -> dict[str, str]:
    body = await request.body()
    import os
    os.makedirs("uploads", exist_ok=True)
    file_path = f"uploads/{file_id}"
    with open(file_path, "wb") as f:
        f.write(body)
    
    if file_id in _mock_files_db:
        _mock_files_db[file_id]["status"] = FileStatus.PENDING
        
    return {"status": "success"}


def get_file_record(file_id: str) -> dict[str, Any] | None:
    """Helper to access the file database internally."""
    return _mock_files_db.get(file_id)
