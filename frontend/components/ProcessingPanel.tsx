"use client";

import { Play, Grid2x2, Loader2, Sliders } from "lucide-react";
import type { ProcessingSettings } from "@/services/imageApi";
import { ResolutionSelector } from "./ResolutionSelector";
import { AlgorithmSelector } from "./AlgorithmSelector";
import { EnhancementSettings } from "./EnhancementSettings";

interface ProcessingPanelProps {
  settings: ProcessingSettings;
  onChange: (patch: Partial<ProcessingSettings>) => void;
  onApplyDefaults: () => void;
  onProcess: () => void;
  onCompareAlgorithms: () => void;
  isProcessing: boolean;
  isComparing: boolean;
  labels?: {
    preferredDefaults: string;
    upscaleBtn: string;
    processing: string;
    compareAllBtn: string;
    comparing: string;
  };
}

export function ProcessingPanel({
  settings,
  onChange,
  onApplyDefaults,
  onProcess,
  onCompareAlgorithms,
  isProcessing,
  isComparing,
  labels,
}: ProcessingPanelProps) {
  const busy = isProcessing || isComparing;

  return (
    <div className="space-y-6 rounded-2xl border border-zinc-800/80 bg-[#16161d]/90 p-6 text-zinc-100 shadow-xl">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={onApplyDefaults}
          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300 transition hover:bg-violet-500/20"
        >
          <Sliders className="h-3.5 w-3.5" />
          {labels?.preferredDefaults ?? "Apply Preferred Defaults"}
        </button>
      </div>

      <ResolutionSelector
        resolution={settings.resolution}
        customWidth={settings.customWidth}
        customHeight={settings.customHeight}
        onChange={onChange}
      />

      <div className="border-t border-zinc-800 pt-5">
        <AlgorithmSelector
          value={settings.interpolation}
          onChange={(interpolation) => onChange({ interpolation })}
        />
      </div>

      <div className="border-t border-zinc-800 pt-5">
        <EnhancementSettings settings={settings} onChange={onChange} />
      </div>

      <div className="flex flex-col gap-3 border-t border-zinc-800 pt-5 sm:flex-row">
        <button
          type="button"
          disabled={busy}
          onClick={onProcess}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Upscale &amp; Enhance
            </>
          )}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onCompareAlgorithms}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isComparing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Comparing...
            </>
          ) : (
            <>
              <Grid2x2 className="h-4 w-4" />
              Compare All 4
            </>
          )}
        </button>
      </div>
    </div>
  );
}
