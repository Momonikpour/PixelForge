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
    </div>
  );
}
