from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass
class GradeResult:
    score: float
    grade: str
    label: str
    verdict: str
    model_version: str
    stub: bool
    processed_at: datetime


def grade_image(content: bytes, filename: str) -> GradeResult:
    """Stub grading seam. Replace body with real ML model call when ready.
    Signature must remain stable: (bytes, str) -> GradeResult.
    """
    return GradeResult(
        score=5.0,
        grade="FN",
        label="FN 5.0",
        verdict="FINE",
        model_version="stub-v0",
        stub=True,
        processed_at=datetime.now(tz=timezone.utc),
    )
