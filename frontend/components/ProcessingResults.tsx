"use client";

import type { ProcessingMetadata } from "@/services/imageApi";

interface ProcessingResultsProps {
  metadata: ProcessingMetadata;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ProcessingResults({ metadata }: ProcessingResultsProps) {
  const items = [
    {
      label: "Original Resolution",
      value: `${metadata.original_width} × ${metadata.original_height}`,
    },
    {
      label: "Output Resolution",
      value: `${metadata.output_width} × ${metadata.output_height}`,
    },
    {
      label: "Scaling Factor",
      value: `${metadata.scale_x}× H / ${metadata.scale_y}× V`,
    },
    {
      label: "Algorithm",
      value: metadata.interpolation.toUpperCase(),
    },
    {
      label: "Original Size",
      value: formatBytes(metadata.original_size_bytes),
    },
    {
      label: "Output Size",
      value: `${formatBytes(metadata.output_size_bytes)} (${metadata.output_format.toUpperCase()})`,
    },
    {
      label: "Processing Time",
      value: `${metadata.processing_ms.toFixed(1)} ms`,
    },
    {
      label: "Enhancement Filters",
      value: metadata.filters.length > 0 ? metadata.filters.join(", ") : "None",
    },
  ];

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#16161d] p-5 shadow-xl">
      <h3 className="mb-3 text-sm font-semibold text-white">Processing Metadata</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-xs text-zinc-400">{item.label}</div>
            <div className="mt-0.5 truncate text-sm font-semibold text-white" title={item.value}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {metadata.original_metrics && metadata.output_metrics && (
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-zinc-800 pt-4 md:grid-cols-2">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-300">Original Luminance Histogram</span>
              <span className="text-zinc-400">
                Laplacian Sharpness: <strong className="text-white">{metadata.original_metrics.sharpness}</strong>
              </span>
            </div>
            <div className="flex h-20 items-end gap-0.5">
              {metadata.original_metrics.histogram.map((v, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t bg-zinc-500/80"
                  style={{ height: `${Math.max(4, v * 100)}%` }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-violet-500/30 bg-zinc-900/50 p-3.5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-violet-300">Enhanced Luminance Histogram</span>
              <span className="text-zinc-400">
                Laplacian Sharpness: <strong className="text-violet-300">{metadata.output_metrics.sharpness}</strong>
              </span>
            </div>
            <div className="flex h-20 items-end gap-0.5">
              {metadata.output_metrics.histogram.map((v, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t bg-violet-500/85"
                  style={{ height: `${Math.max(4, v * 100)}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
