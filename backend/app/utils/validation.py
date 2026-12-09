"""Upload validation: trust file CONTENT (via Pillow header parse), never the filename."""
import io
from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError

MAX_UPLOAD_BYTES = 20 * 1024 * 1024
MAX_INPUT_PIXELS = 50_000_000
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
Image.MAX_IMAGE_PIXELS = MAX_INPUT_PIXELS  # decompression-bomb guard


class ImageValidationError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message, self.status_code = message, status_code


@dataclass(frozen=True)
class ImageHeader:
    format: str
    width: int
    height: int


def inspect_header(data: bytes) -> ImageHeader:
    if not data:
        raise ImageValidationError("The uploaded file is empty.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise ImageValidationError("File is too large (max 20 MB).", 413)
    try:
        with Image.open(io.BytesIO(data)) as img:
            fmt, (width, height) = img.format, img.size
    except Image.DecompressionBombError:
        raise ImageValidationError("Image has too many pixels.", 413)
    except (UnidentifiedImageError, OSError, ValueError):
        raise ImageValidationError("File is not a valid or readable image.", 400)
    if fmt not in ALLOWED_FORMATS:
        raise ImageValidationError("Unsupported format. Use JPG, PNG or WebP.", 415)
    if width * height > MAX_INPUT_PIXELS:
        raise ImageValidationError("Image has too many pixels.", 413)
    return ImageHeader(fmt, width, height)


def decode_image(data: bytes) -> tuple[np.ndarray, ImageHeader]:
    """Return a BGR uint8 array of shape (height, width, 3). Alpha is dropped."""
    header = inspect_header(data)
    image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise ImageValidationError("Image is corrupted and could not be decoded.", 400)
    return image, header
