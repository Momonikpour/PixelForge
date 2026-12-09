"""Phase 2 - the four classical interpolation algorithms.

IMPORTANT: OpenCV's `size` argument is (width, height), but NumPy's
`image.shape` is (height, width, channels). Mixing them up is the most
common OpenCV bug, so every function here takes size as (width, height).
"""
import cv2
import numpy as np

Size = tuple[int, int]  # (width, height)


def nearest_neighbor(image: np.ndarray, size: Size) -> np.ndarray:
    """Copy the closest source pixel. No new colours are invented."""
    return cv2.resize(image, size, interpolation=cv2.INTER_NEAREST)


def bilinear(image: np.ndarray, size: Size) -> np.ndarray:
    """Weighted average of the 4 nearest pixels (2x2 neighbourhood)."""
    return cv2.resize(image, size, interpolation=cv2.INTER_LINEAR)


def bicubic(image: np.ndarray, size: Size) -> np.ndarray:
    """Cubic convolution over a 4x4 neighbourhood (16 pixels)."""
    return cv2.resize(image, size, interpolation=cv2.INTER_CUBIC)


def lanczos(image: np.ndarray, size: Size) -> np.ndarray:
    """Lanczos windowed-sinc kernel over an 8x8 neighbourhood (a=4)."""
    return cv2.resize(image, size, interpolation=cv2.INTER_LANCZOS4)


def area_downscale(image: np.ndarray, size: Size) -> np.ndarray:
    """Pixel-area averaging: the correct choice when shrinking an image."""
    return cv2.resize(image, size, interpolation=cv2.INTER_AREA)


ALGORITHMS = {
    "nearest": nearest_neighbor,
    "bilinear": bilinear,
    "bicubic": bicubic,
    "lanczos": lanczos,
}


def resize_image(image: np.ndarray, size: Size, method: str = "bicubic") -> np.ndarray:
    """Resize with the chosen method; shrinking always uses INTER_AREA."""
    if method not in ALGORITHMS:
        raise ValueError(f"Unknown interpolation method: {method}")
    height, width = image.shape[:2]
    target_width, target_height = size
    if (target_width, target_height) == (width, height):
        return image.copy()
    is_shrinking = target_width <= width and target_height <= height
    if is_shrinking:
        return area_downscale(image, size)
    return ALGORITHMS[method](image, size)
