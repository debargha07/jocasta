from io import BytesIO
from pathlib import Path

from docx import Document
from pypdf import PdfReader

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}


class ApiException(Exception):
    """Structured API error matching the frontend ApiError contract."""

    def __init__(self, code: str, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


def extract_text_from_upload(filename: str, raw_bytes: bytes) -> str:
    """Validate file size/type and extract plain English text from PDF, DOCX, or TXT."""
    if len(raw_bytes) > MAX_FILE_SIZE_BYTES:
        raise ApiException(
            "too_large",
            "File exceeds the 10 MB upload limit. Please shorten or split the document.",
            status_code=413,
        )

    ext = Path(filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ApiException(
            "unsupported_type",
            "Unsupported file format. Please upload a .pdf, .docx, or .txt document.",
            status_code=400,
        )

    if ext == ".txt":
        return _decode_text(raw_bytes)
    if ext == ".pdf":
        return _extract_pdf(raw_bytes)
    return _extract_docx(raw_bytes)


def _decode_text(raw_bytes: bytes) -> str:
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            text = raw_bytes.decode(encoding).strip()
            if text:
                return text
        except UnicodeDecodeError:
            continue
    raise ApiException(
        "unreadable_file",
        "The text file could not be decoded or contains no readable text.",
        status_code=422,
    )


def _extract_pdf(raw_bytes: bytes) -> str:
    try:
        reader = PdfReader(BytesIO(raw_bytes))
        pages = [(page.extract_text() or "").strip() for page in reader.pages]
        text = "\n\n".join(p for p in pages if p).strip()
    except Exception as exc:
        raise ApiException(
            "unreadable_file",
            "Could not read text from this PDF document.",
            status_code=422,
        ) from exc

    if not text:
        raise ApiException(
            "unreadable_file",
            "No extractable text was found in this PDF. Scanned or image-only PDFs require OCR before uploading.",
            status_code=422,
        )
    return text


def _extract_docx(raw_bytes: bytes) -> str:
    try:
        doc = Document(BytesIO(raw_bytes))
        parts: list[str] = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if cells:
                    parts.append(" ".join(cells))
        text = "\n\n".join(parts).strip()
    except Exception as exc:
        raise ApiException(
            "unreadable_file",
            "Could not read text from this DOCX document.",
            status_code=422,
        ) from exc

    if not text:
        raise ApiException(
            "unreadable_file",
            "No extractable text was found in this DOCX document.",
            status_code=422,
        )
    return text

