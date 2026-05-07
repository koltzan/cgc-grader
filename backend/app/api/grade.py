import asyncio

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
from PIL import Image
import io

from app.core.config import settings
from app.core.grading import grade_image
from app.schemas.grade import GradeDetails, GradeError, GradeErrorBody, GradeResponse

router = APIRouter()

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _error(code: str, message: str, status: int) -> JSONResponse:
    body = GradeError(error=GradeErrorBody(code=code, message=message))
    return JSONResponse(status_code=status, content=body.model_dump())


@router.post("/grade")
async def grade(image: UploadFile = File(default=None)):
    if image is None or image.filename == "":
        return _error("MISSING_IMAGE", "No image file provided.", 400)

    content_type = (image.content_type or "").split(";")[0].strip()
    if content_type not in ALLOWED_CONTENT_TYPES:
        return _error(
            "UNSUPPORTED_TYPE",
            f"Unsupported file type '{content_type}'. Accepted: jpeg, png, webp.",
            415,
        )

    content = await image.read()

    if len(content) > settings.max_upload_bytes:
        return _error(
            "FILE_TOO_LARGE",
            f"File exceeds the {settings.max_upload_bytes // (1024 * 1024)}MB limit.",
            413,
        )

    try:
        img = Image.open(io.BytesIO(content))
        img.verify()
    except Exception:
        return _error("DECODE_FAILED", "Could not decode image. File may be corrupted.", 400)

    result = await asyncio.to_thread(grade_image, content, image.filename or "")

    response = GradeResponse(
        score=result.score,
        grade=result.grade,
        label=result.label,
        verdict=result.verdict,
        details=GradeDetails(
            modelVersion=result.model_version,
            stub=result.stub,
            processedAt=result.processed_at,
        ),
    )
    return response
