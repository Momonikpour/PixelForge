"use client";

import { Download } from "lucide-react";
import type { AlgorithmCompareItem } from "@/services/imageApi";

interface AlgorithmComparisonProps {
  results: AlgorithmCompareItem[];
  outputFormat: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AlgorithmComparison({ results, outputFormat }: AlgorithmComparisonProps) {
  if (results.length === 0) return null;

  const downloadItem = (item: AlgorithmCompareItem) => {
    const a = document.createElement("a");
    a.href = `data:${item.media_type};base64,${item.image_base64}`;
    a.download = `pixelforge_${item.algorithm}.${outputFormat}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#16161d] p-5 shadow-xl">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-white">Algorithm Comparison Grid</h3>
        <p className="text-xs text-zinc-400">
          Side-by-side comparison of all four classical interpolation kernels
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {results.map((item) => (
          <div
            key={item.algorithm}
            className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5">
              <span className="text-sm font-semibold text-white">{item.label}</span>
              <span className="text-xs text-violet-300">{item.processing_ms.toFixed(1)} ms</span>
            </div>

            <div className="flex flex-1 items-center justify-center p-2">
              <img
                src={`data:${item.media_type};base64,${item.image_base64}`}
                alt={item.label}
                className="max-h-72 w-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-900/50 px-3.5 py-2.5 text-xs text-zinc-400">
              <span>
                {item.width} × {item.height} • {formatBytes(item.size_bytes)}
              </span>
              <button
                type="button"
                onClick={() => downloadItem(item)}
                className="inline-flex items-center gap-1 rounded-md bg-violet-600/20 px-2.5 py-1 font-medium text-violet-300 transition hover:bg-violet-600/30"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
