import io
from pathlib import Path
import uuid
from fastapi import HTTPException, UploadFile, status
from pypdf import PdfReader

from app.core.config import get_settings

settings = get_settings()

ALLOWED_MIME_TYPES = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
}


def _verify_magic_bytes(content: bytes, expected_ext: str) -> bool:
    if expected_ext == ".pdf":
        return content.startswith(b"%PDF-")
    if expected_ext == ".jpg":
        return content.startswith(b"\xff\xd8\xff")
    return False


async def save_validated_upload(file: UploadFile, allowed_exts: set[str]) -> tuple[str, bytes]:
    if not file.content_type or file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Only PDF and JPG are allowed.",
        )

    ext = ALLOWED_MIME_TYPES[file.content_type]
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File extension {ext} is not permitted for this upload endpoint.",
        )

    content = await file.read()
    if len(content) == 0 or len(content) > settings.MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size must be between 1 byte and 2MB.",
        )

    if not _verify_magic_bytes(content, ext):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File header signature does not match declared MIME type.",
        )

    upload_dir = Path(settings.UPLOAD_DIR).resolve()
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_filename = f"{uuid.uuid4().hex}{ext}"
    dest = (upload_dir / safe_filename).resolve()

    if not str(dest).startswith(str(upload_dir) + "/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file path")

    dest.write_bytes(content)
    return safe_filename, content


def extract_text_from_pdf_bytes(content: bytes) -> str:
    reader = PdfReader(io.BytesIO(content))
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages).strip()
