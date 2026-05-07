from dataclasses import dataclass
from datetime import datetime, timezone
from functools import lru_cache
import io

from PIL import Image


MODEL_VERSION = "efficientnet-b0-v1"

# Grade bands matching the frontend grade-mapping.ts display table.
# Each entry: (min_score_inclusive, grade_code, verdict)
# Ordered high → low; first matching band wins.
_BANDS = [
    (9.8, "MT",    "MINT!"),
    (9.0, "NM",    "NEAR MINT!"),
    (8.0, "VF/NM", "VERY FINE!"),
    (7.0, "VF",    "VERY FINE!"),
    (6.0, "FN/VF", "FINE!"),
    (5.0, "FN",    "FINE!"),
    (4.0, "VG/FN", "VERY GOOD!"),
    (3.0, "GD/VG", "GOOD!"),
    (2.0, "GD",    "GOOD!"),
    (0.0, "FR/PR", "FAIR!"),
]


def _score_to_display(score: float) -> tuple[str, str, str]:
    score = max(0.5, min(10.0, score))
    for min_score, grade, verdict in _BANDS:
        if score >= min_score:
            label = f"{grade} {score:.1f}"
            return grade, label, verdict
    return "FR/PR", f"FR/PR {score:.1f}", "FAIR!"


@dataclass
class GradeResult:
    score: float
    grade: str
    label: str
    verdict: str
    model_version: str
    stub: bool
    processed_at: datetime


@lru_cache(maxsize=1)
def _load_model():
    """Load EfficientNet-B0 from checkpoint. Cached after first call."""
    import torch
    import torch.nn as nn
    from torchvision.models import efficientnet_b0
    from app.core.config import settings

    if not settings.model_path.exists():
        return None

    model = efficientnet_b0(weights=None)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.3),
        nn.Linear(in_features, 1),
    )
    model.load_state_dict(torch.load(settings.model_path, map_location=torch.device("cpu")))
    model.eval()
    return model


def _preprocess(content: bytes):
    """Crop label band, resize to 224×224, return normalized tensor."""
    import torch
    from torchvision import transforms

    img = Image.open(io.BytesIO(content)).convert("RGB")

    # Remove CGC label (top 18%) and barcode strip (bottom 5%)
    w, h = img.size
    top = int(h * 0.18)
    bottom = int(h * 0.95)
    if bottom > top + 10:
        img = img.crop((0, top, w, bottom))

    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])
    return transform(img).unsqueeze(0)


def grade_image(content: bytes, filename: str) -> GradeResult:
    """Grade a comic book image. Signature: (bytes, str) -> GradeResult."""
    model = _load_model()

    if model is None:
        return GradeResult(
            score=5.0,
            grade="FN",
            label="FN 5.0",
            verdict="FINE!",
            model_version="stub-v0",
            stub=True,
            processed_at=datetime.now(tz=timezone.utc),
        )

    import torch

    with torch.no_grad():
        tensor = _preprocess(content)
        raw_score = model(tensor).item()

    score = round(max(0.5, min(10.0, raw_score)), 1)
    grade, label, verdict = _score_to_display(score)

    return GradeResult(
        score=score,
        grade=grade,
        label=label,
        verdict=verdict,
        model_version=MODEL_VERSION,
        stub=False,
        processed_at=datetime.now(tz=timezone.utc),
    )
