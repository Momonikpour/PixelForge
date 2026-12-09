import cv2
import numpy as np


def unsharp_mask(image: np.ndarray, strength: float = 0.5, sigma: float = 1.0) -> np.ndarray:
    """sharpened = original*(1+s) - blurred*s  (== original + s*(original-blurred)).

    (original - blurred) is the 'detail' layer (edges); we add s times it back.
    addWeighted saturates to 0..255, so no overflow wrap-around occurs.
    """
    if strength <= 0:
        return image.copy()
    blurred = cv2.GaussianBlur(image, (0, 0), sigmaX=sigma)
    return cv2.addWeighted(image, 1.0 + strength, blurred, -strength, 0)


def laplacian_sharpness(image: np.ndarray) -> float:
    """Variance of the Laplacian: higher = more edge energy = sharper.
    Only meaningful when comparing images of similar content and size."""
    gray = image if image.ndim == 2 else cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())
