export type InterpolationMethod = "nearest" | "bilinear" | "bicubic" | "lanczos4";

export const INTERPOLATION_LABELS: Record<InterpolationMethod, string> = {
  nearest: "Nearest Neighbor",
  bilinear: "Bilinear",
  bicubic: "Bicubic",
  lanczos4: "Lanczos4",
};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Nearest Neighbor interpolation on RGBA ImageData buffer.
 */
function nearestNeighbor(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dst: Uint8ClampedArray,
  dstW: number,
  dstH: number
): void {
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  for (let y = 0; y < dstH; y++) {
    const sy = Math.min(srcH - 1, Math.floor(y * scaleY));
    const srcRow = sy * srcW;
    const dstRow = y * dstW;
    for (let x = 0; x < dstW; x++) {
      const sx = Math.min(srcW - 1, Math.floor(x * scaleX));
      const si = (srcRow + sx) * 4;
      const di = (dstRow + x) * 4;
      dst[di] = src[si];
      dst[di + 1] = src[si + 1];
      dst[di + 2] = src[si + 2];
      dst[di + 3] = 255;
    }
  }
}

/**
 * Bilinear interpolation on RGBA ImageData buffer.
 */
function bilinear(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dst: Uint8ClampedArray,
  dstW: number,
  dstH: number
): void {
  const scaleX = (srcW - 1) / Math.max(1, dstW - 1);
  const scaleY = (srcH - 1) / Math.max(1, dstH - 1);

  for (let y = 0; y < dstH; y++) {
    const gy = y * scaleY;
    const y0 = Math.floor(gy);
    const y1 = Math.min(srcH - 1, y0 + 1);
    const fy = gy - y0;
    const invFy = 1 - fy;

    for (let x = 0; x < dstW; x++) {
      const gx = x * scaleX;
      const x0 = Math.floor(gx);
      const x1 = Math.min(srcW - 1, x0 + 1);
      const fx = gx - x0;
      const invFx = 1 - fx;

      const w00 = invFx * invFy;
      const w10 = fx * invFy;
      const w01 = invFx * fy;
      const w11 = fx * fy;

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = (y0 * srcW + x1) * 4;
      const i01 = (y1 * srcW + x0) * 4;
      const i11 = (y1 * srcW + x1) * 4;
      const di = (y * dstW + x) * 4;

      dst[di] = src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11;
      dst[di + 1] = src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11;
      dst[di + 2] = src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11;
      dst[di + 3] = 255;
    }
  }
}

/**
 * Keys bicubic kernel (a = -0.5, Catmull-Rom spline).
 */
function cubicWeight(t: number): number {
  const x = Math.abs(t);
  if (x <= 1) {
    return 1.5 * x * x * x - 2.5 * x * x + 1;
  }
  if (x < 2) {
    return -0.5 * x * x * x + 2.5 * x * x - 4 * x + 2;
  }
  return 0;
}

/**
 * Bicubic interpolation (4x4 neighborhood) on RGBA ImageData buffer.
 */
function bicubic(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dst: Uint8ClampedArray,
  dstW: number,
  dstH: number
): void {
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  for (let y = 0; y < dstH; y++) {
    const gy = (y + 0.5) * scaleY - 0.5;
    const iy = Math.floor(gy);
    const fy = gy - iy;

    const wy = [
      cubicWeight(fy + 1),
      cubicWeight(fy),
      cubicWeight(fy - 1),
      cubicWeight(fy - 2),
    ];

    for (let x = 0; x < dstW; x++) {
      const gx = (x + 0.5) * scaleX - 0.5;
      const ix = Math.floor(gx);
      const fx = gx - ix;

      const wx = [
        cubicWeight(fx + 1),
        cubicWeight(fx),
        cubicWeight(fx - 1),
        cubicWeight(fx - 2),
      ];

      let r = 0;
      let g = 0;
      let b = 0;

      for (let j = 0; j < 4; j++) {
        const sy = clamp(iy - 1 + j, 0, srcH - 1);
        const wj = wy[j];
        for (let i = 0; i < 4; i++) {
          const sx = clamp(ix - 1 + i, 0, srcW - 1);
          const w = wj * wx[i];
          const si = (sy * srcW + sx) * 4;
          r += src[si] * w;
          g += src[si + 1] * w;
          b += src[si + 2] * w;
        }
      }

      const di = (y * dstW + x) * 4;
      dst[di] = clamp(r, 0, 255);
      dst[di + 1] = clamp(g, 0, 255);
      dst[di + 2] = clamp(b, 0, 255);
      dst[di + 3] = 255;
    }
  }
}

function sinc(x: number): number {
  if (x === 0) return 1;
  const px = Math.PI * x;
  return Math.sin(px) / px;
}

function lanczos4Weight(t: number): number {
  const x = Math.abs(t);
  if (x >= 4) return 0;
  return sinc(x) * sinc(x / 4);
}

/**
 * Lanczos4 interpolation (8x8 neighborhood, a = 4) on RGBA ImageData buffer.
 */
function lanczos4(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dst: Uint8ClampedArray,
  dstW: number,
  dstH: number
): void {
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  for (let y = 0; y < dstH; y++) {
    const gy = (y + 0.5) * scaleY - 0.5;
    const iy = Math.floor(gy);
    const fy = gy - iy;

    const wy = new Float32Array(8);
    let sumWy = 0;
    for (let j = -3; j <= 4; j++) {
      const w = lanczos4Weight(fy - j);
      wy[j + 3] = w;
      sumWy += w;
    }
    if (sumWy !== 0) {
      for (let j = 0; j < 8; j++) wy[j] /= sumWy;
    }

    for (let x = 0; x < dstW; x++) {
      const gx = (x + 0.5) * scaleX - 0.5;
      const ix = Math.floor(gx);
      const fx = gx - ix;

      const wx = new Float32Array(8);
      let sumWx = 0;
      for (let i = -3; i <= 4; i++) {
        const w = lanczos4Weight(fx - i);
        wx[i + 3] = w;
        sumWx += w;
      }
      if (sumWx !== 0) {
        for (let i = 0; i < 8; i++) wx[i] /= sumWx;
      }

      let r = 0;
      let g = 0;
      let b = 0;

      for (let j = 0; j < 8; j++) {
        const sy = clamp(iy - 3 + j, 0, srcH - 1);
        const wj = wy[j];
        for (let i = 0; i < 8; i++) {
          const sx = clamp(ix - 3 + i, 0, srcW - 1);
          const w = wj * wx[i];
          const si = (sy * srcW + sx) * 4;
          r += src[si] * w;
          g += src[si + 1] * w;
          b += src[si + 2] * w;
        }
      }

      const di = (y * dstW + x) * 4;
      dst[di] = clamp(r, 0, 255);
      dst[di + 1] = clamp(g, 0, 255);
      dst[di + 2] = clamp(b, 0, 255);
      dst[di + 3] = 255;
    }
  }
}

/**
 * Light 3x3 Unsharp Mask sharpening in-place on RGBA buffer.
 */
export function applyUnsharpMask(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  amount = 0.65
): void {
  const copy = new Uint8ClampedArray(data);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c];
        const blur =
          (copy[((y - 1) * width + x) * 4 + c] +
            copy[((y + 1) * width + x) * 4 + c] +
            copy[(y * width + (x - 1)) * 4 + c] +
            copy[(y * width + (x + 1)) * 4 + c] +
            center * 4) /
          8;
        const sharpened = center + amount * (center - blur);
        data[idx + c] = clamp(sharpened, 0, 255);
      }
    }
  }
}

/**
 * Upscale an ImageData ROI using the selected classical interpolation method.
 */
export function upscaleROI(
  srcImage: ImageData,
  dstW: number,
  dstH: number,
  method: InterpolationMethod,
  sharpen: boolean
): ImageData {
  const dstImage = new ImageData(dstW, dstH);
  const src = srcImage.data;
  const dst = dstImage.data;

  switch (method) {
    case "nearest":
      nearestNeighbor(src, srcImage.width, srcImage.height, dst, dstW, dstH);
      break;
    case "bilinear":
      bilinear(src, srcImage.width, srcImage.height, dst, dstW, dstH);
      break;
    case "bicubic":
      bicubic(src, srcImage.width, srcImage.height, dst, dstW, dstH);
      break;
    case "lanczos4":
      lanczos4(src, srcImage.width, srcImage.height, dst, dstW, dstH);
      break;
  }

  if (sharpen) {
    applyUnsharpMask(dst, dstW, dstH, 0.65);
  }

  return dstImage;
}
