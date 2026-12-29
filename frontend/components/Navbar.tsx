"use client";

import { Sun, Moon, Globe } from "lucide-react";
import type { Lang } from "@/lib/i18n";

interface NavbarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  theme: "dark" | "light";
  onThemeToggle: () => void;
  tagline: string;
}

export function Navbar({
  lang,
  onLangChange,
  theme,
  onThemeToggle,
  tagline,
}: NavbarProps) {
  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md ${
        theme === "dark"
          ? "border-zinc-800/80 bg-[#09090b]/85 text-zinc-100"
          : "border-zinc-200 bg-white/85 text-zinc-900"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <a href="/#home" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 text-base font-extrabold text-white shadow-md shadow-violet-600/20">
            M
          </span>
          <span>
            Pixel<span className="text-violet-500">Forge</span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-sm opacity-80 md:flex">
          <a href="/#home" className="transition hover:opacity-100">
            Home
          </a>
          <a href="/#workspace" className="transition hover:opacity-100">
            Workspace
          </a>
          <a href="/#how-it-works" className="transition hover:opacity-100">
            How It Works
          </a>
          <a href="/algorithms" className="transition hover:opacity-100">
            Algorithms
          </a>
          <a href="/mercek" className="font-semibold text-violet-400 transition hover:opacity-100">
            Mercek
          </a>
          <a href="/#about" className="transition hover:opacity-100">
            About
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-400 lg:inline-block">
            {tagline}
          </span>

          {/* 3-Language Toggle */}
          <div className="inline-flex items-center rounded-lg border border-zinc-700/60 bg-zinc-900/20 p-0.5 text-xs">
            <Globe className="mx-1.5 h-3.5 w-3.5 text-violet-400" />
            {(["en", "tr", "fa"] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onLangChange(code)}
                className={`rounded-md px-2 py-1 font-semibold uppercase transition ${
                  lang === code
                    ? "bg-violet-600 text-white"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {/* Light/Dark Mode Toggle */}
          <button
            type="button"
            onClick={onThemeToggle}
            aria-label="Toggle light or dark mode"
            className="rounded-lg border border-zinc-700/60 p-2 transition hover:border-violet-500"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-violet-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
