"""
InsightFlow AI Platform — RAG Pipeline Service.

Processes raw parsed document texts into overlapping semantic chunks, performs vector
database similarity searches, and streams cited completions via OpenAI GPT models.
"""

from __future__ import annotations

import json
import logging
from typing import Any, AsyncGenerator

from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import settings
from app.services.embeddings import generate_embeddings, search_similar, get_openai_client

logger = logging.getLogger(__name__)


def chunk_text(text: str, metadata: dict[str, Any]) -> list[dict[str, Any]]:
    """Split raw document string into overlapping segments suitable for semantic embedding."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
        separators=["\n\n", "\n", " ", ""],
    )
    
    docs = splitter.create_documents(
        texts=[text],
        metadatas=[metadata]
    )
    
    chunks = []
    for doc in docs:
        chunks.append({
            "text": doc.page_content,
            "metadata": doc.metadata
        })
        
    return chunks


async def rag_query(
    query: str,
    user_id: str,
    file_ids: list[str] | None = None,
    history: list[dict[str, str]] | None = None,
) -> AsyncGenerator[str | dict[str, Any], None]:
    """Retrieve document chunks from Pinecone and stream responses from OpenAI."""
    # 1. Fetch query vector
    try:
        query_vectors = await generate_embeddings([query])
        query_vector = query_vectors[0]
    except Exception as exc:
        logger.error("Failed to generate query embedding: %s", exc)
        yield "Error: Could not process query embedding."
        return

    # 2. Query Pinecone database for matching contexts
    try:
        matches = search_similar(
            query_vector=query_vector,
            user_id=user_id,
            file_ids=file_ids,
            top_k=5
        )
    except Exception as exc:
        logger.error("Similarity query failed: %s", exc)
        matches = []

    # 3. Compile contexts into prompt
    contexts = []
    cited_sources = []
    
    for match in matches:
        filename = match.get("filename", "document")
        page_num = match.get("page_number", 1)
        contexts.append(f"Source Document: {filename} (Page {page_num})\nContent excerpt:\n{match['text']}")
        cited_sources.append({
            "document_name": filename,
            "chunk_text": match["text"][:300] + "...",
            "relevance_score": float(match["score"]),
            "page_number": int(page_num)
        })

    # Assemble context block
    context_block = "\n\n---\n\n".join(contexts) if contexts else "No relevant documents found. Answer from general knowledge but warn the user that no specific context was found in their documents."

    # System instruction
    system_prompt = (
        "You are an advanced business intelligence assistant named InsightFlow AI.\n"
        "You help users analyze their corporate files (PDFs, CSVs, slides, documents).\n"
        "Answer the user's question accurately using ONLY the provided contexts below.\n"
        "If the answer cannot be found in the contexts, state clearly that the contexts do not contain "
        "the answer, then provide a general answer based on your knowledge and mark it as 'General Knowledge'.\n"
        "Always cite specific documents and page numbers (e.g. '[Filename Page X]') when referencing facts."
    )

    # Compile message thread
    messages = [
        {"role": "system", "content": system_prompt}
    ]
    
    # Append historical conversations (if available)
    if history:
        for msg in history:
            messages.append({"role": msg["role"], "content": msg["content"]})
            
    # Append current question
    messages.append({
        "role": "user",
        "content": f"Relevant Context Data:\n{context_block}\n\nUser Question: {query}"
    })

    # 4. Stream response from OpenAI Chat Completion
    if not settings.OPENAI_API_KEY:
        # Mock streaming response for offline/local development
        mock_resp = (
            f"**[MOCK RESPONSE]** Thank you for your question: '{query}'.\n\n"
            f"Since `OPENAI_API_KEY` is not set, I am running in mock mode. "
            f"I found {len(cited_sources)} source references to help answer this query. "
            f"Here is a mock answer citing your files."
        )
        for word in mock_resp.split(" "):
            yield word + " "
            import asyncio
            await asyncio.sleep(0.05)
            
        yield {"sources": cited_sources}
        return

    try:
        client = get_openai_client()
        response = client.chat.completions.create(
            model=settings.CHAT_MODEL,
            messages=messages,
            temperature=0.1,  # low temperature for accuracy
            stream=True
        )
        
        # Stream chunks to client
        for chunk in response:
            token = chunk.choices[0].delta.content
            if token:
                yield token
                
        # Send cited sources as the final payload in the generator
        yield {"sources": cited_sources}
        
    except Exception as exc:
        logger.error("Chat completion request failed: %s", exc)
        yield "Error: Failed to stream response from AI model."
