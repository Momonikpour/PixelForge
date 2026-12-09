"""Classical Interpolation Benchmarking Module (PSNR, SSIM, Execution Time).

Procedure:
1. Load high-resolution reference image(s) (or generate a synthetic test pattern if none provided).
2. Downsample by `scale` using cv2.INTER_AREA.
3. Upscale back to the exact reference dimensions using Nearest, Bilinear, Bicubic, and Lanczos4.
4. Measure execution time, PSNR, and SSIM against the aligned reference.
5. Save a structured CSV table and comparison bar charts into `benchmarks/results/`.
"""

import csv
import time
from pathlib import Path
import sys

import cv2
import numpy as np
from skimage.metrics import peak_signal_noise_ratio as psnr
from skimage.metrics import structural_similarity as ssim

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.algorithms.interpolation import (
    upscale_bicubic,
    upscale_bilinear,
    upscale_lanczos,
    upscale_nearest,
)

RESULTS_DIR = Path(__file__).resolve().parent / "results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

ALGORITHMS = {
    "Nearest Neighbor": upscale_nearest,
    "Bilinear": upscale_bilinear,
    "Bicubic": upscale_bicubic,
    "Lanczos4": upscale_lanczos,
}


def make_synthetic_reference(width: int = 1280, height: int = 720) -> np.ndarray:
    """Create a deterministic high-frequency + smooth-gradient test image."""
    x = np.linspace(0, 255, width, dtype=np.float32)
    y = np.linspace(0, 255, height, dtype=np.float32)
    xx, yy = np.meshgrid(x, y)
    b = np.uint8(np.clip(xx, 0, 255))
    g = np.uint8(np.clip(yy, 0, 255))
    r = np.uint8(np.clip(127 + 127 * np.sin(xx / 18.0) * np.cos(yy / 18.0), 0, 255))
    img = cv2.merge([b, g, r])
    cv2.circle(img, (width // 2, height // 2), 140, (255, 255, 255), 4)
    cv2.putText(img, "PIXELFORGE BENCHMARK", (80, 120), cv2.FONT_HERSHEY_SIMPLEX, 2.0, (20, 20, 20), 4)
    return img


def run_benchmark(image: np.ndarray, scale: int = 2) -> list[dict]:
    h, w = image.shape[:2]
    low_res = cv2.resize(image, (w // scale, h // scale), interpolation=cv2.INTER_AREA)
    rows = []

    for name, fn in ALGORITHMS.items():
        t0 = time.perf_counter()
        upscaled = fn(low_res, w, h)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0

        psnr_val = psnr(image, upscaled, data_range=255)
        ssim_val = ssim(image, upscaled, channel_axis=2, data_range=255)
        rows.append({
            "algorithm": name,
            "psnr_db": round(float(psnr_val), 3),
            "ssim": round(float(ssim_val), 4),
            "time_ms": round(elapsed_ms, 2),
        })
    return rows


def save_results(rows: list[dict]) -> None:
    csv_path = RESULTS_DIR / "benchmark_results.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["algorithm", "psnr_db", "ssim", "time_ms"])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Saved CSV: {csv_path}")

    try:
        import matplotlib.pyplot as plt

        names = [r["algorithm"] for r in rows]
        fig, axes = plt.subplots(1, 3, figsize=(13, 4))
        axes[0].bar(names, [r["psnr_db"] for r in rows], color="#7c3aed")
        axes[0].set_title("PSNR (dB) - Higher is closer")
        axes[0].tick_params(axis="x", rotation=20)

        axes[1].bar(names, [r["ssim"] for r in rows], color="#3b82f6")
        axes[1].set_title("SSIM - Higher is closer")
        axes[1].tick_params(axis="x", rotation=20)

        axes[2].bar(names, [r["time_ms"] for r in rows], color="#10b981")
        axes[2].set_title("Execution Time (ms) - Lower is faster")
        axes[2].tick_params(axis="x", rotation=20)

        plt.tight_layout()
        chart_path = RESULTS_DIR / "benchmark_charts.png"
        plt.savefig(chart_path, dpi=150)
        print(f"Saved chart: {chart_path}")
    except ImportError:
        print("matplotlib not installed; skipping chart generation.")


if __name__ == "__main__":
    ref = make_synthetic_reference()
    results = run_benchmark(ref, scale=2)
    for r in results:
        print(r)
    save_results(results)
