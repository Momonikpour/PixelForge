"use client";

import { useRef, useState } from "react";
import { Upload, ImagePlus, AlertCircle } from "lucide-react";

interface ImageUploaderProps {
  onFileSelected: (file: File) => void;
  error?: string | null;
  dropTitle?: string;
  dropDesc?: string;
  browseBtn?: string;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ImageUploader({
  onFileSelected,
  error,
  dropTitle = "Drop your photograph here",
  dropDesc = "Supports JPG, JPEG, PNG, and WebP up to 20 MB",
  browseBtn = "Browse Files",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onFileSelected(file); // Let backend/parent validate and show clear error
      return;
    }
    onFileSelected(file);
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#16161d] p-6 shadow-xl">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition ${
          dragging
            ? "border-violet-500 bg-violet-500/10"
            : "border-zinc-700 bg-zinc-900/50 hover:border-violet-500/60 hover:bg-zinc-900"
        }`}
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600/15 text-violet-400">
          <Upload className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-semibold text-white">{dropTitle}</h3>
        <p className="mt-1.5 text-sm text-zinc-400">{dropDesc}</p>
        <button
          type="button"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
        >
          <ImagePlus className="h-4 w-4" />
          {browseBtn}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
