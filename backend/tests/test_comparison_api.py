import io
import numpy as np
import cv2
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _make_png_bytes(width: int = 64, height: int = 48) -> bytes:
    img = np.zeros((height, width, 3), dtype=np.uint8)
    img[:, : width // 2] = (200, 100, 50)
    ok, buf = cv2.imencode(".png", img)
    assert ok
    return buf.tobytes()


def test_compare_export_returns_png():
    png = _make_png_bytes()
    res = client.post(
        "/api/image/compare-export",
        files={"file": ("sample.png", io.BytesIO(png), "image/png")},
        data={"resolution": "720p", "interpolation": "bicubic"},
    )
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/png"
    assert len(res.content) > 1000


def test_compare_algorithms_returns_all_four():
    png = _make_png_bytes()
    res = client.post(
        "/api/image/compare-algorithms",
        files={"file": ("sample.png", io.BytesIO(png), "image/png")},
        data={"resolution": "720p"},
    )
    assert res.status_code == 200
    data = res.json()
    algos = [item["algorithm"] for item in data["results"]]
    assert algos == ["nearest", "bilinear", "bicubic", "lanczos"]
