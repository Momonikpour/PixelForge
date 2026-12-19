"use client";

import { useState, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ImageUploader } from "@/components/ImageUploader";
import { ImagePreview } from "@/components/ImagePreview";
import { ProcessingPanel } from "@/components/ProcessingPanel";
import { ImageComparison } from "@/components/ImageComparison";
import { ProcessingResults } from "@/components/ProcessingResults";
import { DownloadOptions } from "@/components/DownloadOptions";
import { AlgorithmComparison } from "@/components/AlgorithmComparison";
import { TRANSLATIONS, type Lang } from "@/lib/i18n";
import {
  fetchImageInfo,
  upscaleImage,
  exportComparisonImage,
  compareAllAlgorithms,
  type ImageInfoResponse,
  type ProcessingMetadata,
  type ProcessingSettings,
  type AlgorithmCompareItem,
} from "@/services/imageApi";

const DEFAULT_SETTINGS: ProcessingSettings = {
  resolution: "4k",
  customWidth: 1920,
  customHeight: 1080,
  fitMode: "fit",
  interpolation: "bicubic",
  denoise: "bilateral",
  medianKernel: 3,
  bilateralDiameter: 7,
  bilateralSigma: 50,
  sharpenStrength: 1.5,
  claheEnabled: true,
  claheClipLimit: 1.5,
  brightness: 0,
  contrast: 1.0,
  saturation: 1.0,
  gamma: 1.0,
  outputFormat: "png",
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const t = TRANSLATIONS[lang];

  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [info, setInfo] = useState<ImageInfoResponse | null>(null);
  const [settings, setSettings] = useState<ProcessingSettings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<ProcessingMetadata | null>(null);

  const [isComparing, setIsComparing] = useState(false);
  const [compareResults, setCompareResults] = useState<AlgorithmCompareItem[]>([]);

  const replaceInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelected = async (selected: File) => {
    setError(null);
    setEnhancedUrl(null);
    setMetadata(null);
    setCompareResults([]);

    try {
      const imgInfo = await fetchImageInfo(selected);
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      setFile(selected);
      setOriginalUrl(URL.createObjectURL(selected));
      setInfo(imgInfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const handleRemove = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (enhancedUrl) URL.revokeObjectURL(enhancedUrl);
    setFile(null);
    setOriginalUrl(null);
    setInfo(null);
    setEnhancedUrl(null);
    setMetadata(null);
    setCompareResults([]);
    setError(null);
  };

  const handleProcess = async () => {
    if (!file) return;
    setError(null);
    setIsProcessing(true);
    try {
      const res = await upscaleImage(file, settings);
      if (enhancedUrl) URL.revokeObjectURL(enhancedUrl);
      setEnhancedUrl(res.url);
      setMetadata(res.metadata);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Processing failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompareAlgorithms = async () => {
    if (!file) return;
    setError(null);
    setIsComparing(true);
    try {
      const results = await compareAllAlgorithms(file, settings);
      setCompareResults(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Comparison failed.");
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div
      dir={lang === "fa" ? "rtl" : "ltr"}
      className={`min-h-screen transition-colors ${
        theme === "dark" ? "bg-[#09090b] text-zinc-100" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      <Navbar
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onThemeToggle={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        tagline={t.tagline}
      />
      <Hero
        title={t.heroTitle}
        desc={t.heroDesc}
        startBtn={t.startBtn}
        exploreBtn={t.exploreBtn}
        theme={theme}
      />

      <main className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6">
        {/* Workspace */}
        <section id="workspace" className="space-y-8">
          <div>
            <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-white" : "text-zinc-900"}`}>
              {t.workspaceTitle}
            </h2>
            <p className={`mt-1 text-sm ${theme === "dark" ? "text-zinc-400" : "text-zinc-600"}`}>
              {t.workspaceDesc}
            </p>
          </div>

          {!file || !originalUrl ? (
            <ImageUploader
              onFileSelected={handleFileSelected}
              error={error}
              dropTitle={t.dropTitle}
              dropDesc={t.dropDesc}
              browseBtn={t.browseBtn}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <ImagePreview
                  previewUrl={originalUrl}
                  fileName={file.name}
                  info={info}
                  onReplace={() => replaceInputRef.current?.click()}
                  onRemove={handleRemove}
                />
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileSelected(e.target.files[0]);
                  }}
                />
              </div>

              <div className="lg:col-span-7">
                <ProcessingPanel
                  settings={settings}
                  onChange={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
                  onApplyDefaults={() => setSettings(DEFAULT_SETTINGS)}
                  onProcess={handleProcess}
                  onCompareAlgorithms={handleCompareAlgorithms}
                  isProcessing={isProcessing}
                  isComparing={isComparing}
                  labels={{
                    preferredDefaults: t.preferredDefaults,
                    upscaleBtn: t.upscaleBtn,
                    processing: t.processing,
                    compareAllBtn: t.compareAllBtn,
                    comparing: t.comparing,
                  }}
                />
              </div>
            </div>
          )}

          {error && file && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Results Workspace */}
          {originalUrl && enhancedUrl && metadata && file && (
            <div className="space-y-6">
              <ImageComparison
                originalUrl={originalUrl}
                enhancedUrl={enhancedUrl}
                originalWidth={metadata.original_width}
                originalHeight={metadata.original_height}
                outputWidth={metadata.output_width}
                outputHeight={metadata.output_height}
              />
              <ProcessingResults metadata={metadata} />
              <DownloadOptions
                enhancedUrl={enhancedUrl}
                originalUrl={originalUrl}
                originalFileName={file.name}
                outputFormat={metadata.output_format}
                resolutionLabel={settings.resolution}
                onExportComparison={() => exportComparisonImage(file, settings)}
              />
            </div>
          )}

          {/* Algorithm Comparison Grid */}
          {compareResults.length > 0 && (
            <AlgorithmComparison
              results={compareResults}
              outputFormat={settings.outputFormat}
            />
          )}
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-zinc-800/40 pt-12">
          <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-white" : "text-zinc-900"}`}>
            {t.howItWorks}
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-zinc-400">
            PixelForge executes a deterministic classical computer vision pipeline in Python using
            OpenCV and NumPy. Interpolation estimates new pixel intensities from neighboring pixels
            without inventing non-existent textures.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
            {[
              { step: "1. Optional Denoising", desc: "Median or Bilateral filter reduces sensor noise before scaling." },
              { step: "2. Classical Upscaling", desc: "Nearest, Bilinear, Bicubic, or Lanczos4 resamples the pixel grid." },
              { step: "3. Unsharp Masking", desc: "Subtracts a Gaussian-blurred copy to crisp up edges." },
              { step: "4. CLAHE Contrast", desc: "Enhances local luminance contrast without clipping highlights." },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-zinc-800 bg-[#16161d] p-4">
                <div className="text-sm font-semibold text-violet-300">{item.step}</div>
                <p className="mt-1.5 text-xs text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Algorithms */}
        <section id="algorithms" className="border-t border-zinc-800/40 pt-12">
          <h2 className={`text-2xl font-bold ${theme === "dark" ? "text-white" : "text-zinc-900"}`}>
            {t.algorithms}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Nearest Neighbor", desc: "Copies the closest pixel (1×1). Fastest baseline; produces blocky edges." },
              { title: "Bilinear", desc: "Weighted average of 4 neighbors (2×2). Smooth transitions, slight softening." },
              { title: "Bicubic", desc: "Cubic polynomial over 4×4 neighborhood. Balanced sharpness for photos." },
              { title: "Lanczos4", desc: "Sinc-windowed 8×8 kernel. Crisp edges, may show slight ringing." },
            ].map((a) => (
              <a
                key={a.title}
                href="/algorithms"
                className="block rounded-xl border border-zinc-800 bg-[#16161d] p-4 transition hover:border-violet-500"
              >
                <h3 className="text-sm font-semibold text-white">{a.title}</h3>
                <p className="mt-1.5 text-xs text-zinc-400">{a.desc}</p>
              </a>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className="border-t border-zinc-800/80 pt-12">
          <div className="rounded-2xl border border-zinc-800 bg-[#16161d] p-6">
            <h2 className="text-lg font-bold text-white">About PixelForge</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Made by <span className="font-semibold text-white">MOHAMMAD NIKPOUR</span> (Hitit
              University, Computer Engineering — Görüntü İşleme).
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-800/40 py-8 text-center text-xs opacity-70">
        {t.footer}
      </footer>
    </div>
  );
}
