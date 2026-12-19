import asyncio
import base64
import json

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import Response

from app.schemas.image_schema import (Denoise, FitMode, Interpolation,
                                      OutputFormat, ProcessingOptions, Resolution)
from app.algorithms.tone import compute_image_metrics
from app.services.comparison_canvas import create_comparison_canvas
from app.services.image_processor import process_image
from app.services.resolution import ResolutionError
from app.utils.image_encoding import encode_image
from app.utils.validation import (MAX_UPLOAD_BYTES, ImageValidationError,
                                  decode_image, inspect_header)

router = APIRouter(prefix="/api/image", tags=["image"])
PROCESSING_TIMEOUT_S = 60
METADATA_HEADER = "X-PixelForge-Metadata"


async def read_upload(file: UploadFile) -> bytes:
    """Read in chunks so an oversized upload is rejected without filling RAM."""
    data = bytearray()
    while chunk := await file.read(1024 * 1024):
        data.extend(chunk)
        if len(data) > MAX_UPLOAD_BYTES:
            raise HTTPException(413, "File is too large (max 20 MB).")
    return bytes(data)


@router.post("/info")
async def image_info(file: UploadFile = File(...)):
    data = await read_upload(file)
    try:
        image, header = decode_image(data)
    except ImageValidationError as err:
        raise HTTPException(err.status_code, err.message)
    height, width, channels = image.shape
    return {"width": width, "height": height, "channels": channels,
            "format": header.format, "file_size": len(data), "pixel_count": width * height}


@router.post("/upscale")
async def upscale(
    file: UploadFile = File(...),
    resolution: Resolution = Form(Resolution.uhd4k),
    custom_width: int | None = Form(None),
    custom_height: int | None = Form(None),
    fit_mode: FitMode = Form(FitMode.fit),
    interpolation: Interpolation = Form(Interpolation.bicubic),
    denoise: Denoise = Form(Denoise.none),
    median_kernel: int = Form(3),
    bilateral_diameter: int = Form(7),
    bilateral_sigma: float = Form(50),
    sharpen_strength: float = Form(0.0),
    clahe_enabled: bool = Form(False),
    clahe_clip_limit: float = Form(2.0),
    brightness: float = Form(0.0),
    contrast: float = Form(1.0),
    saturation: float = Form(1.0),
    gamma: float = Form(1.0),
    output_format: OutputFormat = Form(OutputFormat.png),
):
    try:
        options = ProcessingOptions(
            resolution=resolution, custom_width=custom_width, custom_height=custom_height,
            fit_mode=fit_mode, interpolation=interpolation, denoise=denoise,
            median_kernel=median_kernel, bilateral_diameter=bilateral_diameter,
            bilateral_sigma=bilateral_sigma, sharpen_strength=sharpen_strength,
            clahe_enabled=clahe_enabled, clahe_clip_limit=clahe_clip_limit,
            brightness=brightness, contrast=contrast, saturation=saturation, gamma=gamma,
            output_format=output_format)
    except ValueError as err:
        raise HTTPException(422, f"Invalid settings: {err}")
    if median_kernel % 2 == 0:
        raise HTTPException(422, "median_kernel must be odd.")

    data = await read_upload(file)
    try:
        original, header = decode_image(data)
        result = await asyncio.wait_for(
            run_in_threadpool(process_image, original, options), PROCESSING_TIMEOUT_S)
        body, media_type = encode_image(result.image, options.output_format.value)
    except ImageValidationError as err:
        raise HTTPException(err.status_code, err.message)
    except ResolutionError as err:
        raise HTTPException(422, str(err))
    except asyncio.TimeoutError:
        raise HTTPException(504, "Processing took too long.")

    out_h, out_w = result.image.shape[:2]
    orig_h, orig_w = original.shape[:2]
    orig_metrics = compute_image_metrics(original)
    out_metrics = compute_image_metrics(result.image)
    metadata = {
        "original_width": orig_w, "original_height": orig_h,
        "original_size_bytes": len(data), "original_format": header.format,
        "output_width": out_w, "output_height": out_h, "output_size_bytes": len(body),
        "output_format": options.output_format.value,
        "interpolation": options.interpolation.value, "fit_mode": options.fit_mode.value,
        "filters": result.filters, "processing_ms": result.processing_ms,
        "scale_x": round(result.plan.scale_x, 4), "scale_y": round(result.plan.scale_y, 4),
        "original_metrics": orig_metrics,
        "output_metrics": out_metrics,
    }
    return Response(content=body, media_type=media_type,
                    headers={METADATA_HEADER: json.dumps(metadata)})


@router.post("/compare-export")
async def compare_export(
    file: UploadFile = File(...),
    resolution: Resolution = Form(Resolution.uhd4k),
    custom_width: int | None = Form(None),
    custom_height: int | None = Form(None),
    fit_mode: FitMode = Form(FitMode.fit),
    interpolation: Interpolation = Form(Interpolation.bicubic),
    denoise: Denoise = Form(Denoise.none),
    median_kernel: int = Form(3),
    bilateral_diameter: int = Form(7),
    bilateral_sigma: float = Form(50),
    sharpen_strength: float = Form(0.0),
    clahe_enabled: bool = Form(False),
    clahe_clip_limit: float = Form(2.0),
    output_format: OutputFormat = Form(OutputFormat.png),
):
    options = ProcessingOptions(
        resolution=resolution, custom_width=custom_width, custom_height=custom_height,
        fit_mode=fit_mode, interpolation=interpolation, denoise=denoise,
        median_kernel=median_kernel, bilateral_diameter=bilateral_diameter,
        bilateral_sigma=bilateral_sigma, sharpen_strength=sharpen_strength,
        clahe_enabled=clahe_enabled, clahe_clip_limit=clahe_clip_limit,
        output_format=output_format)
    data = await read_upload(file)
    try:
        original, _ = decode_image(data)
        result = await asyncio.wait_for(
            run_in_threadpool(process_image, original, options), PROCESSING_TIMEOUT_S)
        canvas = await run_in_threadpool(create_comparison_canvas, original, result.image)
        body, media_type = encode_image(canvas, "png")
    except ImageValidationError as err:
        raise HTTPException(err.status_code, err.message)
    except ResolutionError as err:
        raise HTTPException(422, str(err))
    except asyncio.TimeoutError:
        raise HTTPException(504, "Comparison export took too long.")
    return Response(content=body, media_type=media_type)


@router.post("/compare-algorithms")
async def compare_algorithms(
    file: UploadFile = File(...),
    resolution: Resolution = Form(Resolution.uhd4k),
    custom_width: int | None = Form(None),
    custom_height: int | None = Form(None),
    fit_mode: FitMode = Form(FitMode.fit),
    denoise: Denoise = Form(Denoise.none),
    median_kernel: int = Form(3),
    bilateral_diameter: int = Form(7),
    bilateral_sigma: float = Form(50),
    sharpen_strength: float = Form(0.0),
    clahe_enabled: bool = Form(False),
    clahe_clip_limit: float = Form(2.0),
    output_format: OutputFormat = Form(OutputFormat.png),
):
    data = await read_upload(file)
    try:
        original, _ = decode_image(data)
    except ImageValidationError as err:
        raise HTTPException(err.status_code, err.message)

    labels = {
        Interpolation.nearest: "Nearest Neighbor",
        Interpolation.bilinear: "Bilinear",
        Interpolation.bicubic: "Bicubic",
        Interpolation.lanczos: "Lanczos4",
    }

    async def run_one(algo: Interpolation):
        opts = ProcessingOptions(
            resolution=resolution, custom_width=custom_width, custom_height=custom_height,
            fit_mode=fit_mode, interpolation=algo, denoise=denoise,
            median_kernel=median_kernel, bilateral_diameter=bilateral_diameter,
            bilateral_sigma=bilateral_sigma, sharpen_strength=sharpen_strength,
            clahe_enabled=clahe_enabled, clahe_clip_limit=clahe_clip_limit,
            output_format=output_format)
        res = await asyncio.wait_for(
            run_in_threadpool(process_image, original, opts), PROCESSING_TIMEOUT_S)
        body, media_type = encode_image(res.image, output_format.value)
        h, w = res.image.shape[:2]
        return {
            "algorithm": algo.value,
            "label": labels[algo],
            "width": w,
            "height": h,
            "processing_ms": res.processing_ms,
            "size_bytes": len(body),
            "image_base64": base64.b64encode(body).decode("ascii"),
            "media_type": media_type,
        }

    try:
        results = await asyncio.gather(*(run_one(a) for a in Interpolation))
    except ResolutionError as err:
        raise HTTPException(422, str(err))
    except asyncio.TimeoutError:
        raise HTTPException(504, "Algorithm comparison took too long.")
    return {"results": results}
