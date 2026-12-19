from enum import Enum

from pydantic import BaseModel, Field


class Interpolation(str, Enum):
    nearest = "nearest"
    bilinear = "bilinear"
    bicubic = "bicubic"
    lanczos = "lanczos"


class Resolution(str, Enum):
    original = "original"
    p720 = "720p"
    fullhd = "fullhd"
    qhd = "qhd"
    uhd4k = "4k"
    custom = "custom"


class FitMode(str, Enum):
    fit = "fit"
    fill = "fill"


class Denoise(str, Enum):
    none = "none"
    median = "median"
    bilateral = "bilateral"


class OutputFormat(str, Enum):
    png = "png"
    jpeg = "jpeg"
    webp = "webp"


class ProcessingOptions(BaseModel):
    resolution: Resolution = Resolution.uhd4k
    custom_width: int | None = Field(None, ge=1)
    custom_height: int | None = Field(None, ge=1)
    fit_mode: FitMode = FitMode.fit
    interpolation: Interpolation = Interpolation.bicubic
    denoise: Denoise = Denoise.none
    median_kernel: int = Field(3, ge=3, le=9)
    bilateral_diameter: int = Field(7, ge=1, le=15)
    bilateral_sigma: float = Field(50, ge=1, le=200)
    sharpen_strength: float = Field(0.0, ge=0, le=3)
    clahe_enabled: bool = False
    clahe_clip_limit: float = Field(2.0, ge=0.5, le=10)
    brightness: float = Field(0.0, ge=-100.0, le=100.0)
    contrast: float = Field(1.0, ge=0.5, le=2.0)
    saturation: float = Field(1.0, ge=0.0, le=2.0)
    gamma: float = Field(1.0, ge=0.4, le=2.5)
    output_format: OutputFormat = OutputFormat.png
