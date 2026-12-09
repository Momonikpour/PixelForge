"use client";

import type { InterpolationMethod } from "@/services/imageApi";

interface AlgorithmSelectorProps {
  value: InterpolationMethod;
  onChange: (value: InterpolationMethod) => void;
}

const ALGORITHMS: {
  id: InterpolationMethod;
  name: string;
  kernel: string;
  desc: string;
}[] = [
  {
    id: "nearest",
    name: "Nearest Neighbor",
    kernel: "1×1",
    desc: "Fastest baseline; copies closest pixel. Shows blocky edges.",
  },
  {
    id: "bilinear",
    name: "Bilinear",
    kernel: "2×2",
    desc: "Weighted average of 4 neighbors. Smooth, can soften details.",
  },
  {
    id: "bicubic",
    name: "Bicubic (Default)",
    kernel: "4×4",
    desc: "Balanced sharpness and smoothness for photographs.",
  },
  {
    id: "lanczos",
    name: "Lanczos4",
    kernel: "8×8",
    desc: "High-precision sinc kernel; strong edge definition, slight ringing.",
  },
];

export function AlgorithmSelector({ value, onChange }: AlgorithmSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Interpolation Algorithm</h3>
        <span className="text-xs text-zinc-400">OpenCV classical kernels</span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {ALGORITHMS.map((algo) => {
          const active = value === algo.id;
          return (
            <button
              key={algo.id}
              type="button"
              onClick={() => onChange(algo.id)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-violet-500 bg-violet-500/15 text-white"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{algo.name}</span>
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] text-zinc-300">
                  {algo.kernel}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">{algo.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
