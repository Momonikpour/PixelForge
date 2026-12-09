export type ResolutionPreset =
  | "original"
  | "720p"
  | "1080p"
  | "1440p"
  | "4k"
  | "custom";

export type FitMode = "fit" | "crop";
export type InterpolationMethod = "nearest" | "bilinear" | "bicubic" | "lanczos";
export type DenoiseMethod = "none" | "median" | "bilateral";
export type OutputFormat = "png" | "jpg" | "webp";

export interface ImageInfoResponse {
  width: number;
  height: number;
  channels: number;
  format: string;
  file_size: number;
  pixel_count: number;
}

export interface ProcessingMetadata {
  original_width: number;
  original_height: number;
  original_size_bytes: number;
  original_format: string;
  output_width: number;
  output_height: number;
  output_size_bytes: number;
  output_format: string;
  interpolation: string;
  fit_mode: string;
  filters: string[];
  processing_ms: number;
  scale_x: number;
  scale_y: number;
}

export interface ProcessingSettings {
  resolution: ResolutionPreset;
  customWidth?: number;
  customHeight?: number;
  fitMode: FitMode;
  interpolation: InterpolationMethod;
  denoise: DenoiseMethod;
  medianKernel: number;
  bilateralDiameter: number;
  bilateralSigma: number;
  sharpenStrength: number;
  claheEnabled: boolean;
  claheClipLimit: number;
  outputFormat: OutputFormat;
}

export interface AlgorithmCompareItem {
  algorithm: InterpolationMethod;
  label: string;
  width: number;
  height: number;
  processing_ms: number;
  size_bytes: number;
  image_base64: string;
  media_type: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function buildSettingsFormData(file: File, settings: ProcessingSettings): FormData {
  const form = new FormData();
  form.append("file", file);
  form.append("resolution", settings.resolution);
  if (settings.resolution === "custom") {
    if (settings.customWidth) form.append("custom_width", String(settings.customWidth));
    if (settings.customHeight) form.append("custom_height", String(settings.customHeight));
  }
  form.append("fit_mode", settings.fitMode);
  form.append("interpolation", settings.interpolation);
  form.append("denoise", settings.denoise);
  form.append("median_kernel", String(settings.medianKernel));
  form.append("bilateral_diameter", String(settings.bilateralDiameter));
  form.append("bilateral_sigma", String(settings.bilateralSigma));
  form.append("sharpen_strength", String(settings.sharpenStrength));
  form.append("clahe_enabled", String(settings.claheEnabled));
  form.append("clahe_clip_limit", String(settings.claheClipLimit));
  form.append("output_format", settings.outputFormat);
  return form;
}

export async function fetchImageInfo(file: File): Promise<ImageInfoResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/api/image/info`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Failed to inspect image." }));
    throw new Error(err.detail || "Failed to inspect image.");
  }
  return res.json();
}

export async function upscaleImage(
  file: File,
  settings: ProcessingSettings
): Promise<{ blob: Blob; url: string; metadata: ProcessingMetadata }> {
  const form = buildSettingsFormData(file, settings);
  const res = await fetch(`${API_BASE}/api/image/upscale`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Upscaling failed." }));
    throw new Error(err.detail || "Upscaling failed.");
  }
  const metaHeader = res.headers.get("X-PixelForge-Metadata");
  if (!metaHeader) {
    throw new Error("Missing processing metadata from server.");
  }
  const metadata: ProcessingMetadata = JSON.parse(metaHeader);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  return { blob, url, metadata };
}

export async function exportComparisonImage(
  file: File,
  settings: ProcessingSettings
): Promise<Blob> {
  const form = buildSettingsFormData(file, settings);
  const res = await fetch(`${API_BASE}/api/image/compare-export`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Comparison export failed." }));
    throw new Error(err.detail || "Comparison export failed.");
  }
  return res.blob();
}

export async function compareAllAlgorithms(
  file: File,
  settings: ProcessingSettings
): Promise<AlgorithmCompareItem[]> {
  const form = buildSettingsFormData(file, settings);
  const res = await fetch(`${API_BASE}/api/image/compare-algorithms`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Algorithm comparison failed." }));
    throw new Error(err.detail || "Algorithm comparison failed.");
  }
  const data = await res.json();
  return data.results;
}
