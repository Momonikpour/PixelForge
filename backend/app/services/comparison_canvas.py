import cv2
import numpy as np


def _fit_to_box(image: np.ndarray, box_w: int, box_h: int) -> np.ndarray:
    """Proportionally resize an image to fit inside (box_w, box_h) without distortion."""
    h, w = image.shape[:2]
    scale = min(box_w / w, box_h / h)
    new_w = max(1, int(round(w * scale)))
    new_h = max(1, int(round(h * scale)))
    interp = cv2.INTER_AREA if scale < 1.0 else cv2.INTER_CUBIC
    return cv2.resize(image, (new_w, new_h), interpolation=interp)


def create_comparison_canvas(
    original: np.ndarray,
    enhanced: np.ndarray,
) -> np.ndarray:
    """Build a side-by-side PNG comparison canvas with labels and resolutions."""
    orig_h, orig_w = original.shape[:2]
    enh_h, enh_w = enhanced.shape[:2]

    panel_w = 800
    panel_h = 600
    padding = 32
    header_h = 64
    footer_h = 44
    gap = 24

    canvas_w = padding * 2 + panel_w * 2 + gap
    canvas_h = padding + header_h + panel_h + footer_h + padding
    canvas = np.full((canvas_h, canvas_w, 3), (18, 18, 24), dtype=np.uint8)

    left_fit = _fit_to_box(original, panel_w, panel_h)
    right_fit = _fit_to_box(enhanced, panel_w, panel_h)

    # Convert BGRA to BGR if needed
    if left_fit.shape[2] == 4:
        left_fit = cv2.cvtColor(left_fit, cv2.COLOR_BGRA2BGR)
    if right_fit.shape[2] == 4:
        right_fit = cv2.cvtColor(right_fit, cv2.COLOR_BGRA2BGR)

    y_top = padding + header_h
    left_x = padding + (panel_w - left_fit.shape[1]) // 2
    left_y = y_top + (panel_h - left_fit.shape[0]) // 2
    right_x = padding + panel_w + gap + (panel_w - right_fit.shape[1]) // 2
    right_y = y_top + (panel_h - right_fit.shape[0]) // 2

    canvas[left_y : left_y + left_fit.shape[0], left_x : left_x + left_fit.shape[1]] = left_fit
    canvas[right_y : right_y + right_fit.shape[0], right_x : right_x + right_fit.shape[1]] = right_fit

    font = cv2.FONT_HERSHEY_SIMPLEX
    cv2.putText(canvas, "ORIGINAL", (padding, padding + 38), font, 1.0, (220, 220, 230), 2, cv2.LINE_AA)
    cv2.putText(
        canvas,
        "ENHANCED",
        (padding + panel_w + gap, padding + 38),
        font,
        1.0,
        (167, 139, 250),
        2,
        cv2.LINE_AA,
    )

    footer_y = y_top + panel_h + 30
    cv2.putText(
        canvas,
        f"{orig_w} x {orig_h}",
        (padding, footer_y),
        font,
        0.7,
        (161, 161, 170),
        1,
        cv2.LINE_AA,
    )
    cv2.putText(
        canvas,
        f"{enh_w} x {enh_h}",
        (padding + panel_w + gap, footer_y),
        font,
        0.7,
        (196, 181, 253),
        1,
        cv2.LINE_AA,
    )
    return canvas
