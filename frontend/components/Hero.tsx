"use client";

import { ArrowDown, Cpu } from "lucide-react";

interface HeroProps {
  title: string;
  desc: string;
  startBtn: string;
  exploreBtn: string;
  theme: "dark" | "light";
}

export function Hero({ title, desc, startBtn, exploreBtn, theme }: HeroProps) {
  const isDark = theme === "dark";
  return (
    <section
      id="home"
      className={`relative overflow-hidden border-b py-16 sm:py-24 ${
        isDark ? "border-zinc-800/70" : "border-zinc-200"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.16),transparent_60%)]" />
      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div
          className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs ${
            isDark
              ? "border-zinc-800 bg-zinc-900/80 text-zinc-300"
              : "border-zinc-300 bg-white text-zinc-700"
          }`}
        >
          <Cpu className="h-3.5 w-3.5 text-violet-500" />
          <span>OpenCV + NumPy • Deterministic Mathematical Upscaling</span>
        </div>

        <h1
          className={`text-4xl font-bold tracking-tight sm:text-6xl ${
            isDark ? "text-white" : "text-zinc-900"
          }`}
        >
          {title}
        </h1>

        <p
          className={`mx-auto mt-5 max-w-2xl text-base sm:text-lg ${
            isDark ? "text-zinc-400" : "text-zinc-600"
          }`}
        >
          {desc}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#workspace"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500"
          >
            {startBtn}
            <ArrowDown className="h-4 w-4" />
          </a>
          <a
            href="#algorithms"
            className={`inline-flex items-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold transition ${
              isDark
                ? "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800"
                : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100"
            }`}
          >
            {exploreBtn}
          </a>
        </div>
      </div>
    </section>
  );
}
