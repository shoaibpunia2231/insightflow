"""
InsightFlow AI Platform — Document Parsing Services.

Extracts text content and structured representations from CSV, PDF, DOCX, and PPTX documents.
"""

from __future__ import annotations

import csv
import logging
from io import BytesIO
from typing import Any

import pandas as pd
import pdfplumber
import fitz  # PyMuPDF
from docx import Document
from pptx import Presentation

logger = logging.getLogger(__name__)


def parse_document(file_bytes: bytes, file_type: str) -> str:
    """Parse raw file bytes into a clean string representation based on the file type."""
    file_type_lower = file_type.lower()
    
    if file_type_lower in ("csv", "text/csv"):
        text_content, _ = parse_csv(file_bytes)
        return text_content
    elif file_type_lower in ("pdf", "application/pdf"):
        return parse_pdf(file_bytes)
    elif file_type_lower in ("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"):
        return parse_docx(file_bytes)
    elif file_type_lower in ("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"):
        return parse_pptx(file_bytes)
    else:
        # Default fallback to plain text decode
        try:
            return file_bytes.decode("utf-8")
        except UnicodeDecodeError:
            try:
                return file_bytes.decode("latin-1")
            except Exception as exc:
                logger.error("Could not parse file bytes as text: %s", exc)
                raise ValueError(f"Unsupported file type or unparsable encoding: {file_type}") from exc


def parse_csv(file_bytes: bytes) -> tuple[str, dict[str, Any]]:
    """Parse CSV files. Returns a text representation for RAG and a summary dict."""
    try:
        # Read with pandas
        df = pd.read_csv(BytesIO(file_bytes))
        
        # Create text representation of rows for vector search / chunk indexing
        text_lines = []
        headers = list(df.columns)
        text_lines.append(f"Columns in CSV: {', '.join(headers)}")
        
        for idx, row in df.iterrows():
            row_items = []
            for col in headers:
                row_items.append(f"{col}: {row[col]}")
            text_lines.append(f"Row {idx + 1} -> {'; '.join(row_items)}")
            
        full_text = "\n".join(text_lines)
        
        # Simple descriptive statistics
        summary = {
            "row_count": len(df),
            "columns": headers,
            "numeric_columns": list(df.select_dtypes(include=["number"]).columns)
        }
        
        return full_text, summary
    except Exception as exc:
        logger.error("CSV parsing failed: %s", exc)
        raise ValueError("Failed to parse CSV file.") from exc


def parse_pdf(file_bytes: bytes) -> str:
    """Extract plain text from PDF using PyMuPDF (fitz) with a pdfplumber fallback."""
    try:
        # PyMuPDF is extremely fast
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text_parts = []
        for page in doc:
            text_parts.append(page.get_text())
        doc.close()
        
        extracted_text = "\n\n".join(text_parts).strip()
        
        if not extracted_text:
            # Fallback to pdfplumber which can extract characters more thoroughly in some formats
            logger.info("PyMuPDF returned empty text, falling back to pdfplumber")
            with pdfplumber.open(BytesIO(file_bytes)) as pdf:
                text_parts = []
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text_parts.append(page_text)
                extracted_text = "\n\n".join(text_parts).strip()
                
        return extracted_text
    except Exception as exc:
        logger.error("PDF parsing failed: %s", exc)
        raise ValueError("Failed to parse PDF file.") from exc


def parse_docx(file_bytes: bytes) -> str:
    """Parse Microsoft Word document (.docx) into paragraphs and tables text."""
    try:
        doc = Document(BytesIO(file_bytes))
        text_parts = []
        
        for para in doc.paragraphs:
            if para.text.strip():
                text_parts.append(para.text)
                
        # Also grab any tables in the document
        for table in doc.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if cells:
                    text_parts.append(" | ".join(cells))
                    
        return "\n\n".join(text_parts)
    except Exception as exc:
        logger.error("DOCX parsing failed: %s", exc)
        raise ValueError("Failed to parse DOCX file.") from exc


def parse_pptx(file_bytes: bytes) -> str:
    """Parse Microsoft PowerPoint presentation (.pptx) slides and shapes text."""
    try:
        prs = Presentation(BytesIO(file_bytes))
        text_parts = []
        
        for slide_idx, slide in enumerate(prs.slides, 1):
            slide_parts = [f"--- Slide {slide_idx} ---"]
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for para in shape.text_frame.paragraphs:
                        if para.text.strip():
                            slide_parts.append(para.text.strip())
                elif shape.has_table:
                    for row in shape.table.rows:
                        row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                        if row_text:
                            slide_parts.append(" | ".join(row_text))
            text_parts.append("\n".join(slide_parts))
            
        return "\n\n".join(text_parts)
    except Exception as exc:
        logger.error("PPTX parsing failed: %s", exc)
        raise ValueError("Failed to parse PPTX file.") from exc
