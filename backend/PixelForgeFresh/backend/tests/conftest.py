import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import cv2, numpy as np, pytest


def make_image(width, height):
    """Smooth gradient + a white square so edges exist (shape is (h, w, 3))."""
    x = np.linspace(0, 255, width, dtype=np.uint8)
    y = np.linspace(0, 255, height, dtype=np.uint8)
    img = np.dstack([np.tile(x, (height, 1)), np.tile(y[:, None], (1, width)),
                     np.full((height, width), 90, np.uint8)])
    img[height // 4:height // 2, width // 4:width // 2] = 255
    return img


def encode(img, ext=".png"):
    return cv2.imencode(ext, img)[1].tobytes()


@pytest.fixture
def landscape_png():
    return encode(make_image(1280, 720))
