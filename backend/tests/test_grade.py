import io
import struct
from PIL import Image
import pytest
from httpx import AsyncClient

from app import __version__


def _make_jpeg_bytes() -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", (10, 10), color=(100, 150, 200))
    img.save(buf, format="JPEG")
    return buf.getvalue()


def _make_png_bytes() -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", (10, 10), color=(200, 100, 50))
    img.save(buf, format="PNG")
    return buf.getvalue()


def _corrupted_jpeg_bytes() -> bytes:
    # Valid JPEG header, then garbage — Pillow will fail to decode
    return b"\xff\xd8\xff\xe0" + b"\x00" * 100 + b"not valid jpeg data"


class TestHealth:
    async def test_returns_200_with_version(self, client: AsyncClient):
        resp = await client.get("/api/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"
        assert data["version"] == __version__


VALID_GRADES = {"MT", "NM", "VF/NM", "VF", "FN/VF", "FN", "VG/FN", "GD/VG", "GD", "FR/PR"}
VALID_VERDICTS = {"MINT!", "NEAR MINT!", "VERY FINE!", "FINE!", "VERY GOOD!", "GOOD!", "FAIR!"}


class TestGradeHappyPath:
    async def test_jpeg_returns_grade_response(self, client: AsyncClient):
        jpeg = _make_jpeg_bytes()
        resp = await client.post(
            "/api/grade",
            files={"image": ("comic.jpg", jpeg, "image/jpeg")},
        )
        assert resp.status_code == 200
        data = resp.json()
        assert 0.5 <= data["score"] <= 10.0
        assert data["grade"] in VALID_GRADES
        assert data["verdict"] in VALID_VERDICTS
        assert data["grade"] in data["label"]
        assert "processedAt" in data["details"]

    async def test_png_returns_200(self, client: AsyncClient):
        png = _make_png_bytes()
        resp = await client.post(
            "/api/grade",
            files={"image": ("comic.png", png, "image/png")},
        )
        assert resp.status_code == 200


class TestGradeErrors:
    async def test_missing_image_returns_400(self, client: AsyncClient):
        resp = await client.post("/api/grade")
        assert resp.status_code == 400
        data = resp.json()
        assert data["error"]["code"] == "MISSING_IMAGE"

    async def test_unsupported_type_returns_415(self, client: AsyncClient):
        resp = await client.post(
            "/api/grade",
            files={"image": ("doc.pdf", b"%PDF content", "application/pdf")},
        )
        assert resp.status_code == 415
        data = resp.json()
        assert data["error"]["code"] == "UNSUPPORTED_TYPE"

    async def test_oversized_file_returns_413(self, client: AsyncClient):
        # Patch settings for this test
        from app.core import config
        original = config.settings.max_upload_bytes
        config.settings.max_upload_bytes = 10  # 10 bytes limit
        try:
            jpeg = _make_jpeg_bytes()  # much larger than 10 bytes
            resp = await client.post(
                "/api/grade",
                files={"image": ("big.jpg", jpeg, "image/jpeg")},
            )
            assert resp.status_code == 413
            data = resp.json()
            assert data["error"]["code"] == "FILE_TOO_LARGE"
        finally:
            config.settings.max_upload_bytes = original

    async def test_corrupted_jpeg_returns_400_decode_failed(self, client: AsyncClient):
        bad = _corrupted_jpeg_bytes()
        resp = await client.post(
            "/api/grade",
            files={"image": ("bad.jpg", bad, "image/jpeg")},
        )
        assert resp.status_code == 400
        data = resp.json()
        assert data["error"]["code"] == "DECODE_FAILED"
