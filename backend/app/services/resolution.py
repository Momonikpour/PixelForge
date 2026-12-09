"""Phase 3 - output-size calculation (pure maths, no image data needed)."""
import math
from dataclasses import dataclass

PRESETS = {
    "720p": (1280, 720),
    "fullhd": (1920, 1080),
    "qhd": (2560, 1440),
    "4k": (3840, 2160),
}
MAX_DIMENSION = 8192
MAX_OUTPUT_PIXELS = 40_000_000


class ResolutionError(ValueError):
    """Invalid or unsafe requested output size."""


@dataclass(frozen=True)
class ResizePlan:
    resize_size: tuple[int, int]  # (w, h) the interpolation produces
    final_size: tuple[int, int]   # (w, h) after optional centre-crop
    scale_x: float
    scale_y: float
    needs_crop: bool


def _check_limits(width: int, height: int) -> None:
    if width < 1 or height < 1:
        raise ResolutionError("Output dimensions must be positive integers.")
    if width > MAX_DIMENSION or height > MAX_DIMENSION:
        raise ResolutionError(f"Output dimensions may not exceed {MAX_DIMENSION}px.")
    if width * height > MAX_OUTPUT_PIXELS:
        raise ResolutionError(f"Output may not exceed {MAX_OUTPUT_PIXELS:,} pixels.")


def plan_resize(src_w: int, src_h: int, preset: str = "4k",
                fit_mode: str = "fit", custom: tuple[int, int] | None = None) -> ResizePlan:
    """Decide output size. Aspect ratio is never distorted.

    fit  : whole image fits inside the target box (output may be smaller than the box).
    fill : image covers the whole box, overflow is centre-cropped.
    The box is rotated for portrait images so 720x1280 + 4K -> 2160x3840.
    """
    if preset == "original":
        return ResizePlan((src_w, src_h), (src_w, src_h), 1.0, 1.0, False)

    if preset == "custom":
        if custom is None:
            raise ResolutionError("Custom resolution needs width and height.")
        box_w, box_h = custom
    elif preset in PRESETS:
        box_w, box_h = PRESETS[preset]
        if src_h > src_w:  # portrait: rotate the box
            box_w, box_h = box_h, box_w
    else:
        raise ResolutionError(f"Unknown resolution preset: {preset}")

    _check_limits(box_w, box_h)

    if fit_mode == "fit":
        if box_w / src_w <= box_h / src_h:   # width is the limiting side
            out_w, out_h = box_w, max(1, round(src_h * box_w / src_w))
        else:
            out_w, out_h = max(1, round(src_w * box_h / src_h)), box_h
        _check_limits(out_w, out_h)
        return ResizePlan((out_w, out_h), (out_w, out_h),
                          out_w / src_w, out_h / src_h, False)

    if fit_mode == "fill":
        scale = max(box_w / src_w, box_h / src_h)
        rw = max(box_w, math.ceil(src_w * scale - 1e-9))
        rh = max(box_h, math.ceil(src_h * scale - 1e-9))
        _check_limits(rw, rh)
        return ResizePlan((rw, rh), (box_w, box_h), rw / src_w, rh / src_h,
                          (rw, rh) != (box_w, box_h))

    raise ResolutionError(f"Unknown fit mode: {fit_mode}")


def center_crop(image, size: tuple[int, int]):
    """NumPy slicing crop: image[y0:y0+h, x0:x0+w] (rows first!)."""
    target_w, target_h = size
    height, width = image.shape[:2]
    x0, y0 = (width - target_w) // 2, (height - target_h) // 2
    return image[y0:y0 + target_h, x0:x0 + target_w].copy()
