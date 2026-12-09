"use client";

import { useState } from "react";
import { Download, Columns2, Image as ImageIcon, Loader2 } from "lucide-react";

interface DownloadOptionsProps {
  enhancedUrl: string;
  originalUrl: string;
  originalFileName: string;
  outputFormat: string;
  resolutionLabel: string;
  onExportComparison: () => Promise<Blob>;
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function DownloadOptions({
  enhancedUrl,
  originalUrl,
  originalFileName,
  outputFormat,
  resolutionLabel,
  onExportComparison,
}: DownloadOptionsProps) {
  const [exporting, setExporting] = useState(false);

  const handleComparisonDownload = async () => {
    setExporting(true);
    try {
      const blob = await onExportComparison();
      const url = URL.createObjectURL(blob);
      triggerDownload(url, `pixelforge_comparison_${resolutionLabel}.png`);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#16161d] p-5 shadow-xl">
      <h3 className="mb-3 text-sm font-semibold text-white">Download Options</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() =>
            triggerDownload(enhancedUrl, `pixelforge_enhanced_${resolutionLabel}.${outputFormat}`)
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <Download className="h-4 w-4" />
          Download Enhanced
        </button>

        <button
          type="button"
          onClick={() => triggerDownload(originalUrl, originalFileName)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
        >
          <ImageIcon className="h-4 w-4" />
          Download Original
        </button>

        <button
          type="button"
          disabled={exporting}
          onClick={handleComparisonDownload}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-500/40 bg-blue-500/10 px-4 py-3 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20 disabled:opacity-50"
        >
          {exporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating PNG...
            </>
          ) : (
            <>
              <Columns2 className="h-4 w-4" />
              Download Comparison
            </>
          )}
        </button>
      </div>
    </div>
  );
}
