import cv2
import numpy as np


def median_filter(image: np.ndarray, kernel_size: int = 3) -> np.ndarray:
    """Replace each pixel by the median of its kxk window (kills salt-and-pepper)."""
    if kernel_size % 2 == 0 or kernel_size < 3:
        raise ValueError("Median kernel size must be an odd number >= 3.")
    return cv2.medianBlur(image, kernel_size)


def bilateral_filter(image: np.ndarray, diameter: int = 7,
                     sigma_color: float = 50, sigma_space: float = 50) -> np.ndarray:
    """Gaussian weights in space AND colour distance: smooths flat areas, keeps edges."""
    if diameter < 1:
        raise ValueError("Bilateral diameter must be >= 1.")
    return cv2.bilateralFilter(image, diameter, sigma_color, sigma_space)
