"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TRANSLATIONS, type Lang } from "@/lib/i18n";

interface AlgoDetail {
  id: "nearest" | "bilinear" | "bicubic" | "lanczos";
  kernel: string;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  math: Record<Lang, string>;
  pros: Record<Lang, string>;
  cons: Record<Lang, string>;
  visualPattern: string[];
}

const ALGO_DETAILS: AlgoDetail[] = [
  {
    id: "nearest",
    kernel: "1×1",
    title: {
      en: "Nearest Neighbor (cv2.INTER_NEAREST)",
      tr: "En Yakın Komşu (cv2.INTER_NEAREST)",
      fa: "نزدیک‌ترین همسایه (cv2.INTER_NEAREST)",
    },
    summary: {
      en: "Selects the single closest original pixel and copies its exact value into the new pixel grid.",
      tr: "En yakın tek orijinal pikseli seçer ve değerini doğrudan yeni piksel ızgarasına kopyalar.",
      fa: "نزدیک‌ترین پیکسل اصلی را انتخاب کرده و مقدار دقیق آن را در شبکه جدید کپی می‌کند.",
    },
    math: {
      en: "f(x, y) = I(round(x / s), round(y / s)) — zero-order hold, no blending.",
      tr: "f(x, y) = I(round(x / s), round(y / s)) — sıfırıncı dereceden tutma, harmanlama yok.",
      fa: "f(x, y) = I(round(x / s), round(y / s)) — بدون ترکیب پیکسل‌های مجاور.",
    },
    pros: {
      en: "Fastest possible execution; preserves exact pixel-art / sharp binary edges.",
      tr: "En hızlı çalışma süresi; piksel sanatı ve keskin ikili kenarları korur.",
      fa: "سریع‌ترین زمان اجرا؛ لبه‌های پیکسلی و گرافیک‌های پیکسلی را دقیق حفظ می‌کند.",
    },
    cons: {
      en: "Produces visible staircase aliasing (blockiness) on natural photographs.",
      tr: "Doğal fotoğraflarda belirgin bloklanma (merdiven etkisi) oluşturur.",
      fa: "در عکس‌های طبیعی باعث ایجاد لبه‌های دندانه‌دار و بلوکی می‌شود.",
    },
    visualPattern: ["#18181b", "#18181b", "#7c3aed", "#7c3aed", "#a78bfa", "#a78bfa"],
  },
  {
    id: "bilinear",
    kernel: "2×2",
    title: {
      en: "Bilinear Interpolation (cv2.INTER_LINEAR)",
      tr: "Çift Doğrusal Enterpolasyon (cv2.INTER_LINEAR)",
      fa: "درون‌یابی دوخطی (cv2.INTER_LINEAR)",
    },
    summary: {
      en: "Computes a distance-weighted average of the 4 nearest pixels (2×2 neighborhood).",
      tr: "En yakın 4 pikselin (2×2 komşuluk) mesafe ağırlıklı ortalamasını hesaplar.",
      fa: "میانگین وزن‌دار بر اساس فاصله از ۴ پیکسل مجاور (همسایگی ۲×۲) محاسبه می‌کند.",
    },
    math: {
      en: "Linear interpolation along X, followed by linear interpolation along Y.",
      tr: "Önce X ekseninde doğrusal enterpolasyon, ardından Y ekseninde doğrusal enterpolasyon.",
      fa: "درون‌یابی خطی در راستای محور X و سپس در راستای محور Y.",
    },
    pros: {
      en: "Very fast and smooth; eliminates blocky staircase artifacts.",
      tr: "Çok hızlı ve pürüzsüzdür; bloklanma hatalarını ortadan kaldırır.",
      fa: "بسیار سریع و نرم؛ حالت پله‌ای و بلوکی را از بین می‌برد.",
    },
    cons: {
      en: "Acts like a mild low-pass filter, softening fine textures and edges.",
      tr: "Hafif bir alçak geçiren filtre gibi davranarak ince dokuları yumuşatır.",
      fa: "مانند فیلتر پایین‌گذر عمل کرده و جزئیات ظریف و لبه‌ها را کمی نرم می‌کند.",
    },
    visualPattern: ["#18181b", "#3b236b", "#5b21b6", "#7c3aed", "#9366f9", "#a78bfa"],
  },
  {
    id: "bicubic",
    kernel: "4×4",
    title: {
      en: "Bicubic Interpolation (cv2.INTER_CUBIC)",
      tr: "Bikübik Enterpolasyon (cv2.INTER_CUBIC)",
      fa: "درون‌یابی دومکعبی (cv2.INTER_CUBIC)",
    },
    summary: {
      en: "Fits a smooth cubic polynomial across a 4×4 neighborhood (16 pixels) for photographic enlargement.",
      tr: "Fotoğraf büyütme için 4×4 komşuluk (16 piksel) üzerinde kübik polinom uygular.",
      fa: "یک چندجمله‌ای مکعبی روی همسایگی ۴×۴ (۱۶ پیکسل) برازش می‌دهد.",
    },
    math: {
      en: "Uses Catmull-Rom / Keys cubic kernel with negative lobes to preserve local contrast.",
      tr: "Yerel kontrastı korumak için negatif loblu kübik çekirdek kullanır.",
      fa: "از کرنل مکعبی با لوب‌های منفی برای حفظ کنتراست محلی استفاده می‌کند.",
    },
    pros: {
      en: "Best all-around balance between smoothness and sharpness for natural photos.",
      tr: "Doğal fotoğraflar için pürüzsüzlük ve keskinlik arasında en iyi denge.",
      fa: "بهترین تعادل بین نرمی و وضوح برای عکس‌های طبیعی.",
    },
    cons: {
      en: "Slower than Bilinear; can introduce subtle overshoot on extreme contrast edges.",
      tr: "Bilinear'dan yavaştır; aşırı kontrastlı kenarlarda hafif taşma yapabilir.",
      fa: "کندتر از Bilinear؛ در لبه‌های با کنتراست شدید ممکن است کمی overshoot ایجاد کند.",
    },
    visualPattern: ["#18181b", "#2e1a52", "#6d28d9", "#7c3aed", "#8b5cf6", "#a78bfa"],
  },
  {
    id: "lanczos",
    kernel: "8×8",
    title: {
      en: "Lanczos4 Interpolation (cv2.INTER_LANCZOS4)",
      tr: "Lanczos4 Enterpolasyon (cv2.INTER_LANCZOS4)",
      fa: "درون‌یابی لانچوش ۴ (cv2.INTER_LANCZOS4)",
    },
    summary: {
      en: "Approximates the ideal sinc reconstruction filter using an 8×8 neighborhood (64 pixels).",
      tr: "8×8 komşuluk (64 piksel) kullanarak ideal sinc yeniden yapılandırma filtresine yaklaşır.",
      fa: "فیلتر ایده‌آل sinc را با استفاده از همسایگی ۸×۸ (۶۴ پیکسل) تقریب می‌زند.",
    },
    math: {
      en: "L(x) = sinc(x) · sinc(x / 4) for |x| < 4, 0 otherwise.",
      tr: "|x| < 4 için L(x) = sinc(x) · sinc(x / 4), aksi halde 0.",
      fa: "L(x) = sinc(x) · sinc(x / 4) برای |x| < 4 و در غیر این صورت ۰.",
    },
    pros: {
      en: "Highest edge definition and detail retention among classical kernels.",
      tr: "Klasik çekirdekler arasında en yüksek kenar netliği ve detay koruması.",
      fa: "بالاترین وضوح لبه و حفظ جزئیات در میان روش‌های کلاسیک.",
    },
    cons: {
      en: "Slowest of the four; may produce faint ringing halos around sharp high-contrast edges.",
      tr: "Dördü arasında en yavaşıdır; keskin kenarlarda hafif hale (ringing) oluşturabilir.",
      fa: "کندترین روش؛ ممکن است در اطراف لبه‌های بسیار تیز هاله خفیف (ringing) ایجاد کند.",
    },
    visualPattern: ["#18181b", "#141024", "#7c3aed", "#8b5cf6", "#b79cff", "#a78bfa"],
  },
];

export default function AlgorithmsPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    nearest: true,
    bilinear: true,
    bicubic: true,
    lanczos: true,
  });

  const t = TRANSLATIONS[lang];
  const isDark = theme === "dark";

  const toggleAll = (open: boolean) => {
    setExpanded({ nearest: open, bilinear: open, bicubic: open, lanczos: open });
  };

  return (
    <div
      dir={lang === "fa" ? "rtl" : "ltr"}
      className={`min-h-screen transition-colors ${
        isDark ? "bg-[#09090b] text-zinc-100" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      <Navbar
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onThemeToggle={() => setTheme((p) => (p === "dark" ? "light" : "dark"))}
        tagline={t.tagline}
      />

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/#workspace"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-400 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Workspace
            </Link>
            <h1 className="mt-2 text-3xl font-bold">{t.algorithms}</h1>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => toggleAll(true)}
              className="rounded-lg border border-zinc-700/60 px-3 py-1.5 text-xs font-medium hover:border-violet-500"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => toggleAll(false)}
              className="rounded-lg border border-zinc-700/60 px-3 py-1.5 text-xs font-medium hover:border-violet-500"
            >
              Collapse All
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {ALGO_DETAILS.map((algo) => {
            const isOpen = !!expanded[algo.id];
            return (
              <div
                key={algo.id}
                className={`rounded-2xl border p-5 transition ${
                  isDark
                    ? "border-zinc-800 bg-[#16161d]"
                    : "border-zinc-200 bg-white shadow-sm"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpanded((prev) => ({ ...prev, [algo.id]: !prev[algo.id] }))
                  }
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-violet-600/20 px-2.5 py-1 text-xs font-bold text-violet-400">
                      {algo.kernel}
                    </span>
                    <h2 className="text-base font-semibold">{algo.title[lang]}</h2>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 opacity-70" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
                  )}
                </button>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-zinc-800/30 pt-4 text-sm">
                    <p className="opacity-85">{algo.summary[lang]}</p>
                    <div className="rounded-lg bg-zinc-900/40 px-3 py-2 font-mono text-xs text-violet-300">
                      {algo.math[lang]}
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs">
                        <strong className="text-emerald-400">Pros: </strong>
                        {algo.pros[lang]}
                      </div>
                      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs">
                        <strong className="text-amber-400">Cons: </strong>
                        {algo.cons[lang]}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1.5 text-xs opacity-60">
                        Edge Transition Profile (Low → High)
                      </div>
                      <div className="flex h-6 overflow-hidden rounded-lg border border-zinc-700/50">
                        {algo.visualPattern.map((color, i) => (
                          <div key={i} className="flex-1" style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
