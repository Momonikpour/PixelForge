"use client";

import type { DenoiseMethod, OutputFormat, ProcessingSettings } from "@/services/imageApi";

interface EnhancementSettingsProps {
  settings: ProcessingSettings;
  onChange: (patch: Partial<ProcessingSettings>) => void;
}

export function EnhancementSettings({ settings, onChange }: EnhancementSettingsProps) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-white">1. Optional Denoising (Pre-Upscale)</h3>
        <div className="grid grid-cols-3 gap-2">
          {(["none", "median", "bilateral"] as DenoiseMethod[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChange({ denoise: mode })}
              className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition ${
                settings.denoise === mode
                  ? "border-violet-500 bg-violet-500/15 text-white"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white"
              }`}
            >
              {mode === "none" ? "Off" : mode}
            </button>
          ))}
        </div>
        {settings.denoise === "median" && (
          <div className="mt-2.5 flex items-center justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-900/40 px-3 py-2">
            <span className="text-xs text-zinc-400">Median Kernel (odd): {settings.medianKernel}</span>
            <input
              type="range"
              min={3}
              max={9}
              step={2}
              value={settings.medianKernel}
              onChange={(e) => onChange({ medianKernel: Number(e.target.value) })}
              className="accent-violet-500"
            />
          </div>
        )}
        {settings.denoise === "bilateral" && (
          <div className="mt-2.5 space-y-2 rounded-lg border border-zinc-800 bg-zinc-900/40 px-3 py-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-400">Sigma Color/Space: {settings.bilateralSigma}</span>
              <input
                type="range"
                min={10}
                max={150}
                step={10}
                value={settings.bilateralSigma}
                onChange={(e) => onChange({ bilateralSigma: Number(e.target.value) })}
                className="accent-violet-500"
              />
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">2. Unsharp Masking (Sharpening)</h3>
          <span className="text-xs text-violet-400">{settings.sharpenStrength.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={2}
          step={0.1}
          value={settings.sharpenStrength}
          onChange={(e) => onChange({ sharpenStrength: Number(e.target.value) })}
          className="w-full accent-violet-500"
        />
        <p className="mt-1 text-xs text-zinc-500">
          Enhances edges by subtracting a Gaussian-blurred copy from the upscaled image.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3.5">
        <label className="flex cursor-pointer items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-white">3. CLAHE Local Contrast</div>
            <div className="text-xs text-zinc-400">
              Adaptive histogram equalization on luminance channel
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.claheEnabled}
            onChange={(e) => onChange({ claheEnabled: e.target.checked })}
            className="h-4 w-4 accent-violet-500"
          />
        </label>
        {settings.claheEnabled && (
          <div className="mt-3 flex items-center justify-between gap-4 border-t border-zinc-800 pt-2.5">
            <span className="text-xs text-zinc-400">Clip Limit: {settings.claheClipLimit.toFixed(1)}</span>
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={settings.claheClipLimit}
              onChange={(e) => onChange({ claheClipLimit: Number(e.target.value) })}
              className="accent-violet-500"
            />
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3.5">
        <div className="text-sm font-semibold text-white">4. Color &amp; Tone Adjustments</div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-400">
              <span>Brightness</span>
              <span className="text-violet-400">{settings.brightness}</span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={5}
              value={settings.brightness}
              onChange={(e) => onChange({ brightness: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-400">
              <span>Contrast</span>
              <span className="text-violet-400">{settings.contrast.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.05}
              value={settings.contrast}
              onChange={(e) => onChange({ contrast: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-400">
              <span>Saturation</span>
              <span className="text-violet-400">{settings.saturation.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0}
              max={2.0}
              step={0.05}
              value={settings.saturation}
              onChange={(e) => onChange({ saturation: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-400">
              <span>Gamma</span>
              <span className="text-violet-400">{settings.gamma.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.5}
              step={0.05}
              value={settings.gamma}
              onChange={(e) => onChange({ gamma: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-white">Output Format</h3>
        <div className="grid grid-cols-3 gap-2">
          {(["png", "jpeg", "webp"] as OutputFormat[]).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => onChange({ outputFormat: fmt })}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold uppercase transition ${
                settings.outputFormat === fmt
                  ? "border-violet-500 bg-violet-500/15 text-white"
                  : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white"
              }`}
            >
              {fmt === "jpeg" ? "JPG" : fmt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
