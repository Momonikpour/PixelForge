import cv2
import numpy as np

FORMATS = {
    "png": (".png", [cv2.IMWRITE_PNG_COMPRESSION, 3], "image/png"),
    "jpeg": (".jpg", [cv2.IMWRITE_JPEG_QUALITY, 95], "image/jpeg"),
    "webp": (".webp", [cv2.IMWRITE_WEBP_QUALITY, 95], "image/webp"),
}


def encode_image(image: np.ndarray, fmt: str) -> tuple[bytes, str]:
    ext, params, media_type = FORMATS[fmt]
    ok, buffer = cv2.imencode(ext, image, params)
    if not ok:
        raise RuntimeError("Could not encode the output image.")
    return buffer.tobytes(), media_type
