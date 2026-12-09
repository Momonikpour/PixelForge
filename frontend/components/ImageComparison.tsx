"use client";

import { useState, useRef } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Columns2,
} from "lucide-react";

interface ImageComparisonProps {
  originalUrl: string;
  enhancedUrl: string;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
}

export function ImageComparison({
  originalUrl,
  enhancedUrl,
  originalWidth,
  originalHeight,
  outputWidth,
  outputHeight,
}: ImageComparisonProps) {
  const [showSlider, setShowSlider] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const panStart = useRef({ x: 0, y: 0 });

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom <= 1) return;
    setIsPanning(true);
    panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
  };

  const handleMouseUp = () => setIsPanning(false);

  const imgStyle = {
    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
    transition: isPanning ? "none" : "transform 150ms ease-out",
  };

  return (
    <div
      className={`rounded-2xl border border-zinc-800 bg-[#16161d] p-5 shadow-xl ${
        fullscreen ? "fixed inset-4 z-50 flex flex-col overflow-auto bg-[#09090b]" : ""
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">Before &amp; After Comparison</h3>
          <p className="text-xs text-zinc-400">
            Original image is preserved untouched for visual inspection
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSlider((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showSlider
                ? "border-violet-500 bg-violet-500/15 text-white"
                : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500"
            }`}
          >
            {showSlider ? (
              <>
                <Columns2 className="h-3.5 w-3.5" />
                Side-by-Side
              </>
            ) : (
              <>
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Interactive Slider
              </>
            )}
          </button>

          <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
              className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-xs text-zinc-300">{zoom.toFixed(1)}×</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(5, Number((z + 0.5).toFixed(1))))}
              className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800"
              title="Reset Zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 p-1.5 text-zinc-300 hover:border-zinc-500"
            title={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Side-by-Side View (always available, stacked on mobile) */}
      {!showSlider && (
        <div
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs font-semibold text-zinc-300">
              <span>ORIGINAL IMAGE</span>
              <span className="text-zinc-400">
                {originalWidth} × {originalHeight}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-hidden p-2">
              <img
                src={originalUrl}
                alt="Original"
                style={imgStyle}
                className={`max-h-[420px] w-full object-contain ${zoom > 1 ? "cursor-grab" : ""}`}
                draggable={false}
              />
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border border-violet-500/40 bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-800 bg-violet-950/30 px-3 py-2 text-xs font-semibold text-violet-300">
              <span>ENHANCED IMAGE</span>
              <span className="text-violet-200">
                {outputWidth} × {outputHeight}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-hidden p-2">
              <img
                src={enhancedUrl}
                alt="Enhanced"
                style={imgStyle}
                className={`max-h-[420px] w-full object-contain ${zoom > 1 ? "cursor-grab" : ""}`}
                draggable={false}
              />
            </div>
          </div>
        </div>
      )}

      {/* Draggable Before/After Slider */}
      {showSlider && (
        <div className="space-y-3">
          <div className="relative mx-auto max-h-[500px] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 select-none">
            <img
              src={enhancedUrl}
              alt="Enhanced"
              style={imgStyle}
              className="mx-auto max-h-[500px] w-full object-contain"
              draggable={false}
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={originalUrl}
                alt="Original"
                style={imgStyle}
                className="mx-auto max-h-[500px] w-full object-contain"
                draggable={false}
              />
            </div>

            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.9)]"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -left-3 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-violet-300 bg-violet-600 text-[10px] font-bold text-white shadow">
                ↔
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Before and after comparison slider"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>

          <div className="flex justify-between text-xs text-zinc-400">
            <span>
              Left: Original ({originalWidth} × {originalHeight})
            </span>
            <span>
              Right: Enhanced ({outputWidth} × {outputHeight})
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
