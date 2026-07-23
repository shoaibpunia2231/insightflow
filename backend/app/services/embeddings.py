"""
InsightFlow AI Platform — Vector Embeddings & Indexing Service.

Interfaces with OpenAI for vector embeddings creation and Pinecone for vector storing
and similarity retrieval, isolated by user_id tenants.
"""

from __future__ import annotations

import logging
from typing import Any

from openai import OpenAI
from pinecone import Pinecone, ServerlessSpec

from app.config import settings

logger = logging.getLogger(__name__)

# Singletons initialized lazily
_openai_client: OpenAI | None = None
_pinecone_client: Pinecone | None = None


def get_openai_client() -> OpenAI:
    """Return a thread-safe singleton OpenAI client."""
    global _openai_client
    if _openai_client is None:
        _openai_client = OpenAI(
            api_key=settings.OPENAI_API_KEY or "ollama",
            base_url="http://localhost:11434/v1"
        )
    return _openai_client


def get_pinecone_client() -> Pinecone | None:
    """Return the Pinecone client singleton. Returns None if key is missing."""
    global _pinecone_client
    if not settings.PINECONE_API_KEY:
        logger.warning("PINECONE_API_KEY is not configured. Running vector operations in mock mode.")
        return None
    if _pinecone_client is None:
        try:
            _pinecone_client = Pinecone(api_key=settings.PINECONE_API_KEY)
        except Exception as exc:
            logger.error("Failed to initialize Pinecone client: %s", exc)
            return None
    return _pinecone_client


def get_pinecone_index() -> Any:
    """Return the Pinecone index. Creates it serverless-ly if it does not exist."""
    pc = get_pinecone_client()
    if not pc:
        return None

    index_name = settings.PINECONE_INDEX
    try:
        existing_indexes = [idx.name for idx in pc.list_indexes()]
        if index_name not in existing_indexes:
            logger.info("Pinecone Index '%s' not found. Creating serverless...", index_name)
            pc.create_index(
                name=index_name,
                dimension=1536,  # text-embedding-3-small dimension
                metric="cosine",
                spec=ServerlessSpec(cloud="aws", region="us-east-1"),
            )
        return pc.Index(index_name)
    except Exception as exc:
        logger.error("Failed to get or create Pinecone Index: %s", exc)
        return None


async def generate_embeddings(texts: list[str]) -> list[list[float]]:
    """Batch generates vector embeddings for a list of text strings using OpenAI."""
    if not settings.OPENAI_API_KEY:
        # Fallback dummy embeddings for mock local dev without API key
        logger.warning("OPENAI_API_KEY is not set. Generating mock embeddings.")
        dummy_vector = [0.0] * 1536
        return [dummy_vector for _ in texts]

    try:
        client = get_openai_client()
        response = client.embeddings.create(
            model=settings.EMBEDDING_MODEL,
            input=texts,
        )
        return [item.embedding for item in response.data]
    except Exception as exc:
        logger.error("OpenAI embedding generation failed: %s", exc)
        raise RuntimeError("Failed to generate text embeddings via OpenAI.") from exc


def upsert_embeddings(chunks: list[dict[str, Any]], user_id: str, document_id: str) -> None:
    """Batch upload chunks with their embeddings and metadata to Pinecone index."""
    index = get_pinecone_index()
    if not index:
        logger.warning("Pinecone Index not initialized. Skipping actual upsert.")
        return

    try:
        vectors = []
        for idx, chunk in enumerate(chunks):
            vectors.append({
                "id": f"{document_id}_{idx}",
                "values": chunk["embedding"],
                "metadata": {
                    "text": chunk["text"],
                    "document_id": document_id,
                    "user_id": user_id,
                    "filename": chunk.get("metadata", {}).get("filename", "unknown"),
                    "page_number": chunk.get("metadata", {}).get("page_number", 1),
                }
            })

        # Pinecone recommend batch size of 100-200 vectors maximum
        batch_size = 100
        for i in range(0, len(vectors), batch_size):
            batch = vectors[i:i + batch_size]
            index.upsert(vectors=batch)
            logger.info("Upserted batch of %d vectors to Pinecone namespace: default", len(batch))
    except Exception as exc:
        logger.error("Pinecone upsert failed: %s", exc)
        raise RuntimeError("Failed to index document embeddings in Pinecone.") from exc


def search_similar(query_vector: list[float], user_id: str, file_ids: list[str] | None = None, top_k: int = 5) -> list[dict[str, Any]]:
    """Retrieve similar document chunks for RAG, filtering by tenant (user_id) and option file_ids."""
    index = get_pinecone_index()
    if not index:
        logger.warning("Pinecone Index not initialized. Returning empty mock search results.")
        return []

    # Construction filter parameters for tenant isolation
    metadata_filter: dict[str, Any] = {
        "user_id": {"$eq": user_id}
    }
    
    # If filtering by specific document uploads
    if file_ids:
        metadata_filter["document_id"] = {"$in": file_ids}

    try:
        response = index.query(
            vector=query_vector,
            top_k=top_k,
            include_metadata=True,
            filter=metadata_filter
        )
        
        matches = []
        for match in response.matches:
            matches.append({
                "document_id": match.metadata.get("document_id", "unknown"),
                "chunk_index": int(match.id.split("_")[-1]) if "_" in match.id else 0,
                "text": match.metadata.get("text", ""),
                "score": match.score,
                "filename": match.metadata.get("filename", "unknown"),
                "page_number": match.metadata.get("page_number", 1),
            })
        return matches
    except Exception as exc:
        logger.error("Pinecone similarity search failed: %s", exc)
        raise RuntimeError("Failed to search vector database.") from exc


def delete_document_embeddings(document_id: str) -> None:
    """Wipe out all vectors associated with a deleted document."""
    index = get_pinecone_index()
    if not index:
        logger.warning("Pinecone Index not initialized. Skipping delete.")
        return

    try:
        # Delete by metadata filter
        index.delete(filter={"document_id": {"$eq": document_id}})
        logger.info("Wiped vectors for document: %s", document_id)
    except Exception as exc:
        logger.error("Pinecone delete failed: %s", exc)
        raise RuntimeError("Failed to clean up vector database records.") from exc
