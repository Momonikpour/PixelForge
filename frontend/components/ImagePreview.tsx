"use client";

import { RefreshCw, Trash2, FileImage } from "lucide-react";
import type { ImageInfoResponse } from "@/services/imageApi";

interface ImagePreviewProps {
  previewUrl: string;
  fileName: string;
  info: ImageInfoResponse | null;
  onReplace: () => void;
  onRemove: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImagePreview({
  previewUrl,
  fileName,
  info,
  onReplace,
  onRemove,
}: ImagePreviewProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#16161d] p-5 shadow-xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 truncate">
          <FileImage className="h-5 w-5 shrink-0 text-violet-400" />
          <span className="truncate text-sm font-medium text-zinc-200">{fileName}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplace}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Replace
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        <img
          src={previewUrl}
          alt="Original upload preview"
          className="mx-auto max-h-80 w-auto object-contain"
        />
      </div>

      {info && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-xs text-zinc-400">Dimensions</div>
            <div className="mt-0.5 text-sm font-semibold text-white">
              {info.width} × {info.height}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-xs text-zinc-400">Format</div>
            <div className="mt-0.5 text-sm font-semibold uppercase text-white">{info.format}</div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-xs text-zinc-400">File Size</div>
            <div className="mt-0.5 text-sm font-semibold text-white">
              {formatBytes(info.file_size)}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
            <div className="text-xs text-zinc-400">Pixels</div>
            <div className="mt-0.5 text-sm font-semibold text-white">
              {(info.pixel_count / 1_000_000).toFixed(2)} MP
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
