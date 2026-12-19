import cv2
import numpy as np


def adjust_tone(
    image: np.ndarray,
    brightness: float = 0.0,
    contrast: float = 1.0,
    saturation: float = 1.0,
    gamma: float = 1.0,
) -> np.ndarray:
    """Apply classical Brightness, Contrast, Saturation, and Gamma adjustments."""
    out = image.copy()

    # Preserve alpha channel if present
    has_alpha = out.shape[2] == 4
    alpha = out[:, :, 3] if has_alpha else None
    bgr = out[:, :, :3] if has_alpha else out

    # 1. Brightness & Contrast: out = clip(contrast * img + brightness, 0, 255)
    if brightness != 0.0 or contrast != 1.0:
        bgr = cv2.convertScaleAbs(bgr, alpha=contrast, beta=brightness)

    # 2. Gamma correction via lookup table: ((i / 255) ** (1 / gamma)) * 255
    if gamma != 1.0 and gamma > 0:
        inv_gamma = 1.0 / gamma
        table = np.array(
            [((i / 255.0) ** inv_gamma) * 255.0 for i in range(256)],
            dtype=np.uint8,
        )
        bgr = cv2.LUT(bgr, table)

    # 3. Saturation in HSV space
    if saturation != 1.0:
        hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32)
        hsv[:, :, 1] = np.clip(hsv[:, :, 1] * saturation, 0, 255)
        bgr = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)

    if has_alpha and alpha is not None:
        return np.dstack([bgr, alpha])
    return bgr


def compute_image_metrics(image: np.ndarray, bins: int = 32) -> dict:
    """Compute Laplacian variance sharpness score and normalized luminance histogram."""
    bgr = image[:, :, :3] if image.shape[2] == 4 else image
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    sharpness = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    hist = cv2.calcHist([gray], [0], None, [bins], [0, 256]).flatten()
    max_val = float(hist.max()) if hist.max() > 0 else 1.0
    hist_norm = [round(float(v / max_val), 3) for v in hist]
    return {
        "sharpness": round(sharpness, 2),
        "histogram": hist_norm,
    }
