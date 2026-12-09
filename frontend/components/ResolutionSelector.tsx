"use client";

import type { ResolutionPreset } from "@/services/imageApi";

interface ResolutionSelectorProps {
  resolution: ResolutionPreset;
  customWidth?: number;
  customHeight?: number;
  title?: string;
  aspectNote?: string;
  onChange: (patch: {
    resolution?: ResolutionPreset;
    customWidth?: number;
    customHeight?: number;
  }) => void;
}

const PRESETS: { id: ResolutionPreset; label: string; desc: string }[] = [
  { id: "original", label: "Original", desc: "Keep size" },
  { id: "720p", label: "720p HD", desc: "1280 × 720" },
  { id: "1080p", label: "Full HD", desc: "1920 × 1080" },
  { id: "1440p", label: "QHD", desc: "2560 × 1440" },
  { id: "4k", label: "4K UHD", desc: "3840 × 2160" },
  { id: "custom", label: "Custom", desc: "Your size" },
];

export function ResolutionSelector({
  resolution,
  customWidth,
  customHeight,
  title = "Target Resolution",
  aspectNote = "Aspect ratio preserved",
  onChange,
}: ResolutionSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs opacity-60">{aspectNote}</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {PRESETS.map((p) => {
          const active = resolution === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange({ resolution: p.id })}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-violet-500 bg-violet-500/15"
                  : "border-zinc-700/50 bg-zinc-900/20 hover:border-zinc-500"
              }`}
            >
              <div className="text-sm font-semibold">{p.label}</div>
              <div className="text-xs opacity-60">{p.desc}</div>
            </button>
          );
        })}
      </div>

      {resolution === "custom" && (
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-700/50 bg-zinc-900/20 p-3">
          <div>
            <label className="mb-1 block text-xs opacity-70">Width (px)</label>
            <input
              type="number"
              min={16}
              max={7680}
              value={customWidth ?? 1920}
              onChange={(e) => onChange({ customWidth: Number(e.target.value) })}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs opacity-70">Height (px)</label>
            <input
              type="number"
              min={16}
              max={4320}
              value={customHeight ?? 1080}
              onChange={(e) => onChange({ customHeight: Number(e.target.value) })}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
