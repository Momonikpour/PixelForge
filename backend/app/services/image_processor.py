"""Pipeline: original -> denoise -> upscale -> sharpen -> contrast -> final.
No FastAPI imports here, so it can be tested and reused (benchmarks) on its own."""
import time
from dataclasses import dataclass, field

import numpy as np

from app.algorithms.contrast import apply_clahe
from app.algorithms.denoising import bilateral_filter, median_filter
from app.algorithms.interpolation import resize_image
from app.algorithms.sharpening import unsharp_mask
from app.algorithms.tone import adjust_tone
from app.schemas.image_schema import Denoise, ProcessingOptions
from app.services.resolution import ResizePlan, center_crop, plan_resize


@dataclass
class ProcessResult:
    image: np.ndarray
    plan: ResizePlan
    filters: list[str] = field(default_factory=list)
    processing_ms: float = 0.0


def process_image(original: np.ndarray, options: ProcessingOptions) -> ProcessResult:
    """Never modifies `original` (every step returns a new array)."""
    height, width = original.shape[:2]
    custom = None
    if options.resolution.value == "custom":
        custom = (options.custom_width or 0, options.custom_height or 0)
    plan = plan_resize(width, height, options.resolution.value, options.fit_mode.value, custom)

    started = time.perf_counter()
    image, filters = original, []

    if options.denoise == Denoise.median:   # denoise BEFORE upscaling: cheaper, and
        image = median_filter(image, options.median_kernel)   # noise isn't magnified
        filters.append(f"median(k={options.median_kernel})")
    elif options.denoise == Denoise.bilateral:
        image = bilateral_filter(image, options.bilateral_diameter,
                                 options.bilateral_sigma, options.bilateral_sigma)
        filters.append(f"bilateral(d={options.bilateral_diameter},sigma={options.bilateral_sigma:g})")

    image = resize_image(image, plan.resize_size, options.interpolation.value)
    if plan.needs_crop:
        image = center_crop(image, plan.final_size)

    if options.sharpen_strength > 0:
        image = unsharp_mask(image, options.sharpen_strength)
        filters.append(f"unsharp(strength={options.sharpen_strength:g})")
    if options.clahe_enabled:
        image = apply_clahe(image, options.clahe_clip_limit)
        filters.append(f"clahe(clip={options.clahe_clip_limit:g})")

    if (
        options.brightness != 0.0
        or options.contrast != 1.0
        or options.saturation != 1.0
        or options.gamma != 1.0
    ):
        image = adjust_tone(
            image,
            brightness=options.brightness,
            contrast=options.contrast,
            saturation=options.saturation,
            gamma=options.gamma,
        )
        filters.append("tone")

    elapsed_ms = (time.perf_counter() - started) * 1000
    return ProcessResult(image, plan, filters, round(elapsed_ms, 2))
