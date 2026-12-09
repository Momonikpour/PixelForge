import json, cv2, numpy as np
from fastapi.testclient import TestClient
from app.main import app
from conftest import encode, make_image

client = TestClient(app)


def post(data, **fields):
    return client.post("/api/image/upscale", files={"file": ("x.png", data, "image/png")}, data=fields)


def decode(resp):
    return cv2.imdecode(np.frombuffer(resp.content, np.uint8), cv2.IMREAD_COLOR)


def test_health():
    assert client.get("/api/health").json()["status"] == "ok"


def test_info(landscape_png):
    r = client.post("/api/image/info", files={"file": ("a.png", landscape_png)})
    body = r.json()
    assert (body["width"], body["height"], body["channels"], body["format"]) == (1280, 720, 3, "PNG")
    assert body["pixel_count"] == 1280 * 720 and body["file_size"] == len(landscape_png)


def test_720p_to_4k_and_metadata_accuracy(landscape_png):
    r = post(landscape_png, resolution="4k", interpolation="lanczos", sharpen_strength="0.5")
    assert r.status_code == 200
    img, meta = decode(r), json.loads(r.headers["X-PixelForge-Metadata"])
    assert img.shape == (2160, 3840, 3)
    assert (meta["output_width"], meta["output_height"]) == (3840, 2160)
    assert meta["scale_x"] == meta["scale_y"] == 3.0
    assert meta["output_size_bytes"] == len(r.content) and meta["processing_ms"] > 0
    assert meta["interpolation"] == "lanczos" and meta["filters"] == ["unsharp(strength=0.5)"]


def test_portrait_and_odd_ratio():
    r = post(encode(make_image(300, 400)), resolution="fullhd", output_format="jpeg")
    assert r.headers["content-type"] == "image/jpeg" and decode(r).shape == (1440, 1080, 3)


def test_invalid_inputs():
    assert post(b"not an image").status_code == 400
    assert post(b"").status_code == 400
    assert post(encode(make_image(20, 20)), resolution="custom").status_code == 422
    assert post(encode(make_image(20, 20)), resolution="custom",
                custom_width="99999", custom_height="10").status_code == 422
    assert post(encode(make_image(20, 20)), sharpen_strength="9").status_code == 422
    assert post(encode(make_image(20, 20)), interpolation="ai").status_code == 422
    assert post(encode(make_image(20, 20)), denoise="median", median_kernel="4").status_code == 422


def test_gif_rejected_by_content():
    from PIL import Image; import io
    buf = io.BytesIO(); Image.new("RGB", (10, 10)).save(buf, "GIF")
    assert post(buf.getvalue()).status_code == 415
