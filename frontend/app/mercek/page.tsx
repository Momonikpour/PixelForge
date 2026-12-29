"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  Camera,
  Film,
  Sparkles,
  Upload,
  Play,
  Pause,
  ArrowLeft,
  Gauge,
  ZoomIn,
  CircleDot,
} from "lucide-react";
import {
  InterpolationMethod,
  INTERPOLATION_LABELS,
  upscaleROI,
} from "@/lib/interpolation";

type SourceMode = "video" | "webcam";

const METHODS: { id: InterpolationMethod; key: string; label: string }[] = [
  { id: "nearest", key: "1", label: "Nearest Neighbor" },
  { id: "bilinear", key: "2", label: "Bilinear" },
  { id: "bicubic", key: "3", label: "Bicubic" },
  { id: "lanczos4", key: "4", label: "Lanczos4" },
];

export default function MercekPage() {
  const [mode, setMode] = useState<SourceMode>("video");
  const [method, setMethod] = useState<InterpolationMethod>("bicubic");
  const [zoom, setZoom] = useState<number>(3);
  const [radius, setRadius] = useState<number>(110);
  const [sharpen, setSharpen] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [videoName, setVideoName] = useState<string>("Demo Pattern (Upload a video to test)");
  const [hasVideoFile, setHasVideoFile] = useState<boolean>(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<{ fps: number; ms: number }>({ fps: 0, ms: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const lensCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 400,
    y: 250,
    active: true,
  });

  // Keyboard shortcuts 1-4 for interpolation methods, Space for Play/Pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "1") setMethod("nearest");
      else if (e.key === "2") setMethod("bilinear");
      else if (e.key === "3") setMethod("bicubic");
      else if (e.key === "4") setMethod("lanczos4");
      else if (e.code === "Space" && mode === "video" && hasVideoFile) {
        e.preventDefault();
        const video = videoRef.current;
        if (video) {
          if (video.paused) {
            video.play().catch(() => {});
            setIsPlaying(true);
          } else {
            video.pause();
            setIsPlaying(false);
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, hasVideoFile]);

  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  // Switch between Video and Webcam
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setWebcamError(null);

    if (mode === "webcam") {
      navigator.mediaDevices
        ?.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
        .then((stream) => {
          streamRef.current = stream;
          video.srcObject = stream;
          video.play().catch(() => {});
          setIsPlaying(true);
        })
        .catch((err) => {
          setWebcamError(err?.message || "Webcam access denied or unavailable.");
        });
    } else {
      stopWebcam();
      video.srcObject = null;
    }

    return () => {
      if (mode === "webcam") stopWebcam();
    };
  }, [mode, stopWebcam]);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !videoRef.current) return;
    stopWebcam();
    setMode("video");
    const url = URL.createObjectURL(file);
    videoRef.current.srcObject = null;
    videoRef.current.src = url;
    videoRef.current.loop = true;
    videoRef.current.muted = true;
    videoRef.current.play().catch(() => {});
    setHasVideoFile(true);
    setVideoName(file.name);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || (!hasVideoFile && mode === "video")) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const stopVideo = () => {
    const video = videoRef.current;
    if (!video || (!hasVideoFile && mode === "video")) return;
    video.pause();
    video.currentTime = 0;
    setIsPlaying(false);
  };

  // Main render loop
  useEffect(() => {
    let animId = 0;
    let frameCount = 0;
    let lastFpsTime = performance.now();
    let tDemo = 0;

    if (!offscreenRef.current) offscreenRef.current = document.createElement("canvas");
    if (!lensCanvasRef.current) lensCanvasRef.current = document.createElement("canvas");

    const render = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const offscreen = offscreenRef.current!;
      const lensCanvas = lensCanvasRef.current!;

      if (canvas) {
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
        const lensCtx = lensCanvas.getContext("2d");

        if (ctx && offCtx && lensCtx) {
          const W = canvas.width;
          const H = canvas.height;
          offscreen.width = W;
          offscreen.height = H;

          const videoReady =
            video &&
            (mode === "webcam" || hasVideoFile) &&
            video.readyState >= 2 &&
            video.videoWidth > 0;

          if (videoReady && video) {
            offCtx.drawImage(video, 0, 0, W, H);
          } else {
            // Procedural demo pattern when no video file is uploaded yet
            tDemo += 0.025;
            offCtx.fillStyle = "#09090b";
            offCtx.fillRect(0, 0, W, H);

            // Fine grid
            offCtx.strokeStyle = "#27272a";
            offCtx.lineWidth = 1;
            for (let gx = 0; gx < W; gx += 24) {
              offCtx.beginPath();
              offCtx.moveTo(gx, 0);
              offCtx.lineTo(gx, H);
              offCtx.stroke();
            }
            for (let gy = 0; gy < H; gy += 24) {
              offCtx.beginPath();
              offCtx.moveTo(0, gy);
              offCtx.lineTo(W, gy);
              offCtx.stroke();
            }

            // Moving high-contrast geometric targets
            const cx = W / 2 + Math.cos(tDemo) * 180;
            const cy = H / 2 + Math.sin(tDemo * 1.3) * 110;
            offCtx.strokeStyle = "#8b5cf6";
            offCtx.lineWidth = 3;
            offCtx.beginPath();
            offCtx.arc(cx, cy, 65, 0, Math.PI * 2);
            offCtx.stroke();

            offCtx.fillStyle = "#3b82f6";
            offCtx.fillRect(cx - 28, cy - 28, 56, 56);

            offCtx.fillStyle = "#e4e4e7";
            offCtx.font = "bold 18px monospace";
            offCtx.fillText("PIXELFORGE MERCEK DEMO", 28, 42);
            offCtx.font = "13px monospace";
            offCtx.fillStyle = "#a1a1aa";
            offCtx.fillText("Move cursor over frame • Upload a video or switch to Webcam", 28, 66);
          }

          // Draw base frame
          ctx.drawImage(offscreen, 0, 0);

          // Draw Mercek circular magnifier
          const { x: mx, y: my, active } = mouseRef.current;
          let procMs = 0;

          if (active) {
            const t0 = performance.now();
            const diam = radius * 2;
            const srcSize = Math.max(8, Math.round(diam / zoom));
            const halfSrc = Math.floor(srcSize / 2);

            let roi: ImageData;
            if (videoReady && video) {
              // Sample directly from native video/webcam resolution to avoid downscale blur
              const scaleX = video.videoWidth / W;
              const scaleY = video.videoHeight / H;
              const natSrcW = Math.max(8, Math.round(srcSize * scaleX));
              const natSrcH = Math.max(8, Math.round(srcSize * scaleY));
              const natSx = Math.max(0, Math.min(video.videoWidth - natSrcW, Math.round(mx * scaleX - natSrcW / 2)));
              const natSy = Math.max(0, Math.min(video.videoHeight - natSrcH, Math.round(my * scaleY - natSrcH / 2)));

              lensCanvas.width = natSrcW;
              lensCanvas.height = natSrcH;
              lensCtx.drawImage(video, natSx, natSy, natSrcW, natSrcH, 0, 0, natSrcW, natSrcH);
              roi = lensCtx.getImageData(0, 0, natSrcW, natSrcH);
            } else {
              const sx = Math.max(0, Math.min(W - srcSize, Math.round(mx - halfSrc)));
              const sy = Math.max(0, Math.min(H - srcSize, Math.round(my - halfSrc)));
              roi = offCtx.getImageData(sx, sy, srcSize, srcSize);
            }

            const upscaled = upscaleROI(roi, diam, diam, method, sharpen);

            lensCanvas.width = diam;
            lensCanvas.height = diam;
            lensCtx.putImageData(upscaled, 0, 0);

            procMs = performance.now() - t0;

            // Clip circular lens on main canvas
            ctx.save();
            ctx.beginPath();
            ctx.arc(mx, my, radius, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(lensCanvas, mx - radius, my - radius);

            // Subtle crosshair inside lens
            ctx.strokeStyle = "rgba(255,255,255,0.35)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(mx - 10, my);
            ctx.lineTo(mx + 10, my);
            ctx.moveTo(mx, my - 10);
            ctx.lineTo(mx, my + 10);
            ctx.stroke();
            ctx.restore();

            // Magnifying glass handle (45 deg bottom-right)
            const angle = Math.PI / 4;
            const hx1 = mx + Math.cos(angle) * (radius + 3);
            const hy1 = my + Math.sin(angle) * (radius + 3);
            const hx2 = mx + Math.cos(angle) * (radius + 54);
            const hy2 = my + Math.sin(angle) * (radius + 54);

            ctx.save();
            ctx.lineCap = "round";
            // Handle shadow
            ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.moveTo(hx1 + 2, hy1 + 3);
            ctx.lineTo(hx2 + 2, hy2 + 3);
            ctx.stroke();

            // Ergonomic dark grip
            const handleGrad = ctx.createLinearGradient(hx1, hy1, hx2, hy2);
            handleGrad.addColorStop(0, "#7c3aed");
            handleGrad.addColorStop(0.25, "#3f3f46");
            handleGrad.addColorStop(1, "#18181b");
            ctx.strokeStyle = handleGrad;
            ctx.lineWidth = 11;
            ctx.beginPath();
            ctx.moveTo(hx1, hy1);
            ctx.lineTo(hx2, hy2);
            ctx.stroke();

            // Metallic bezel ring
            ctx.shadowColor = "rgba(139, 92, 246, 0.55)";
            ctx.shadowBlur = 16;
            const bezelGrad = ctx.createLinearGradient(
              mx - radius,
              my - radius,
              mx + radius,
              my + radius
            );
            bezelGrad.addColorStop(0, "#c4b5fd");
            bezelGrad.addColorStop(0.5, "#7c3aed");
            bezelGrad.addColorStop(1, "#312e81");
            ctx.strokeStyle = bezelGrad;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(mx, my, radius, 0, Math.PI * 2);
            ctx.stroke();

            // Inner crisp rim highlight
            ctx.shadowBlur = 0;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(mx, my, radius - 2.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // Badge under lens
            const badgeText = `${INTERPOLATION_LABELS[method]} • ${zoom}x${sharpen ? " • Unsharp" : ""}`;
            ctx.font = "600 12px sans-serif";
            const tw = ctx.measureText(badgeText).width + 16;
            const bx = Math.max(8, Math.min(W - tw - 8, mx - tw / 2));
            const by = Math.min(H - 28, my + radius + 12);
            ctx.fillStyle = "rgba(9, 9, 11, 0.85)";
            ctx.fillRect(bx, by, tw, 22);
            ctx.strokeStyle = "rgba(139, 92, 246, 0.5)";
            ctx.lineWidth = 1;
            ctx.strokeRect(bx, by, tw, 22);
            ctx.fillStyle = "#e4e4e7";
            ctx.fillText(badgeText, bx + 8, by + 15);
          }

          frameCount++;
          const now = performance.now();
          if (now - lastFpsTime >= 400) {
            const fps = Math.round((frameCount * 1000) / (now - lastFpsTime));
            setMetrics({ fps, ms: Number(procMs.toFixed(2)) });
            frameCount = 0;
            lastFpsTime = now;
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [mode, hasVideoFile, method, zoom, radius, sharpen]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    mouseRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      active: true,
    };
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to PixelForge
            </Link>
            <h1 className="text-base font-semibold tracking-tight sm:text-lg">
              Mercek <span className="text-violet-400">• Real-Time Interpolation Magnifier</span>
            </h1>
          </div>

          {/* Live Metrics */}
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
              <Gauge className="h-3.5 w-3.5" />
              {metrics.fps} FPS
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-violet-300">
              ROI: {metrics.ms} ms
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1600px] gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[1fr_300px]">
        {/* Canvas Stage */}
        <div className="flex flex-col gap-3">
          <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => {
                mouseRef.current.active = false;
              }}
              className="w-full cursor-crosshair block"
            />
            {webcamError && mode === "webcam" && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/90 p-6 text-center">
                <p className="max-w-md text-sm text-rose-400">{webcamError}</p>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <p>
              Active Source: <span className="text-zinc-200 font-medium">{mode === "webcam" ? "Live Webcam" : videoName}</span> • Keys <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">1</kbd>–<kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">4</kbd> switch interpolation • <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">Space</kbd> Play/Pause
            </p>
            {mode === "video" && hasVideoFile && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-violet-500"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={stopVideo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-rose-500"
                >
                  Stop
                </button>
              </div>
            )}
          </div>
          <video ref={videoRef} className="hidden" playsInline muted />
        </div>

        {/* Controls Sidebar */}
        <aside className="flex flex-col gap-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
          {/* Source Mode */}
          <div>
            <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Input Source
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("video")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  mode === "video"
                    ? "border-violet-500 bg-violet-600/20 text-violet-200"
                    : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Film className="h-4 w-4" />
                Video File
              </button>
              <button
                type="button"
                onClick={() => setMode("webcam")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  mode === "webcam"
                    ? "border-violet-500 bg-violet-600/20 text-violet-200"
                    : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Camera className="h-4 w-4" />
                Webcam
              </button>
            </div>

            {mode === "video" && (
              <div className="mt-3 flex gap-2">
                <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-violet-500 hover:text-white">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Video
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                </label>
                {hasVideoFile && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-200 hover:border-zinc-600"
                    title={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Interpolation Algorithm */}
          <div>
            <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Interpolation (Keys 1–4)
            </h2>
            <div className="flex flex-col gap-2">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    method === m.id
                      ? "border-violet-500 bg-violet-600/20 text-white"
                      : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  <span>{m.label}</span>
                  <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">
                    {m.key}
                  </kbd>
                </button>
              ))}
            </div>
          </div>

          {/* Zoom & Radius */}
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <ZoomIn className="h-3.5 w-3.5 text-violet-400" />
                  Zoom Level
                </span>
                <span className="font-mono text-violet-300">{zoom}x</span>
              </div>
              <input
                type="range"
                min={2}
                max={6}
                step={0.5}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <CircleDot className="h-3.5 w-3.5 text-violet-400" />
                  Lens Radius
                </span>
                <span className="font-mono text-violet-300">{radius} px</span>
              </div>
              <input
                type="range"
                min={60}
                max={180}
                step={10}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </div>
          </div>

          {/* Unsharp Mask */}
          <button
            type="button"
            onClick={() => setSharpen((s) => !s)}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
              sharpen
                ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Unsharp Mask Sharpening
            </span>
            <span>{sharpen ? "ON" : "OFF"}</span>
          </button>
        </aside>
      </main>
    </div>
  );
}
