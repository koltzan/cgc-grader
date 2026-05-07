from datetime import datetime
from pydantic import BaseModel


class GradeDetails(BaseModel):
    modelVersion: str
    stub: bool
    processedAt: datetime


class GradeResponse(BaseModel):
    score: float
    grade: str
    label: str
    verdict: str
    details: GradeDetails


class GradeErrorBody(BaseModel):
    code: str
    message: str


class GradeError(BaseModel):
    error: GradeErrorBody
