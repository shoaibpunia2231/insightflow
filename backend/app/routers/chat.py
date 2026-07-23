"""
InsightFlow AI Platform — Chat Router.

Handles retrieval-augmented generation (RAG) queries, allowing users to ask natural
language questions about uploaded documents and stream cited answers.
"""

from __future__ import annotations

import json
import logging
from typing import AsyncGenerator
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse

from app.models.schemas import ChatRequest, ChatResponse
from app.utils.auth import CurrentUser, get_current_user
from app.services.rag import rag_query

logger = logging.getLogger(__name__)
router = APIRouter()

# In-memory mock storage for tracking conversations
# Maps conversation_id to {"user_id": str, "messages": list[dict]}
_mock_chat_db: dict[str, dict[str, Any]] = {}


@router.post("/", summary="Submit RAG query and stream responses")
async def chat_query(
    request: ChatRequest,
    user: CurrentUser = Depends(get_current_user),
) -> StreamingResponse:
    """Submit a question to the AI, which queries Pinecone and streams the answer.

    Responses are sent as Server-Sent Events (SSE) data stream containing text tokens
    and final cited sources.
    """
    conversation_id = request.conversation_id or str(uuid4())
    
    # Verify file ownership (if user requested specific document filters)
    if request.file_ids:
        from app.routers.upload import get_file_record
        for file_id in request.file_ids:
            file_info = get_file_record(file_id)
            if not file_info or file_info["user_id"] != user.user_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Access to document '{file_id}' denied or document does not exist.",
                )

    async def stream_generator() -> AsyncGenerator[str, None]:
        # 1. Initialize conversation in mock DB if new
        import datetime
        if conversation_id not in _mock_chat_db:
            _mock_chat_db[conversation_id] = {
                "user_id": user.user_id,
                "messages": []
            }
        
        # Add user message to history
        _mock_chat_db[conversation_id]["messages"].append({
            "role": "user",
            "content": request.query,
            "created_at": datetime.datetime.utcnow().isoformat(),
        })
        
        full_answer = []
        sources = []

        try:
            # Call RAG query service generator
            # Inside the generator, we yield chunk-by-chunk tokens
            async for chunk in rag_query(
                query=request.query,
                user_id=user.user_id,
                file_ids=request.file_ids,
                history=_mock_chat_db[conversation_id]["messages"][:-1] # pass historical context excluding current message
            ):
                # Check if this is the final sources dictionary
                if isinstance(chunk, dict) and "sources" in chunk:
                    sources = chunk["sources"]
                    # Yield sources at the end of the stream
                    yield f"data: {json.dumps({'sources': sources})}\n\n"
                else:
                    text_token = str(chunk)
                    full_answer.append(text_token)
                    yield f"data: {json.dumps({'token': text_token})}\n\n"
            
            # Save assistant response to history
            _mock_chat_db[conversation_id]["messages"].append({
                "role": "assistant",
                "content": "".join(full_answer),
                "sources": sources,
                "created_at": datetime.datetime.utcnow().isoformat(),
            })
            
            # Yield end of stream indicator
            yield f"data: {json.dumps({'done': True, 'conversation_id': conversation_id})}\n\n"
        except Exception as exc:
            logger.error("RAG pipeline streaming error: %s", exc)
            yield f"data: {json.dumps({'error': 'An error occurred while generating response.'})}\n\n"

    return StreamingResponse(
        stream_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # disable buffering in Nginx
        },
    )


@router.get("/history/{conversation_id}", summary="Get conversation history")
async def get_chat_history(
    conversation_id: str,
    user: CurrentUser = Depends(get_current_user),
) -> dict[str, Any]:
    """Retrieve all historical messages for a given chat session."""
    conv_data = _mock_chat_db.get(conversation_id)
    if not conv_data or conv_data.get("user_id") != user.user_id:
        return {
            "conversation_id": conversation_id,
            "messages": [],
        }
    return {
        "conversation_id": conversation_id,
        "messages": conv_data["messages"],
    }


@router.delete("/history/{conversation_id}", summary="Clear conversation history")
async def clear_chat_history(
    conversation_id: str,
    user: CurrentUser = Depends(get_current_user),
) -> dict[str, str]:
    """Wipe out all stored messages for a chat session."""
    conv_data = _mock_chat_db.get(conversation_id)
    if conv_data and conv_data.get("user_id") == user.user_id:
        _mock_chat_db.pop(conversation_id)
    return {"message": "Chat history cleared successfully.", "conversation_id": conversation_id}
