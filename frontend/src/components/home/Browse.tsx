import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useInView } from "../../lib/useInView";
import { TOOLS, CATS } from "../../tools/index";

const ICON: Record<string, string> = {
  Image: "🖼️",
  PDF: "📄",
  AI: "🧠",
  Text: "📝",
  Developer: "</>",
  Calculators: "🧮",
  Converters: "🔁",
  Everyday: "✨",
};

export function Categories() {
  const [cat, setCat] = useState(CATS[0]);
  const railRef = useRef<HTMLDivElement | null>(null);
  const list = TOOLS.filter((t) => t.cat === cat);

  const go = (d: number) => {
    if (railRef.current) {
      railRef.current.scrollBy({ left: d * 280, behavior: "smooth" });
    }
  };

  const arrow =
    "grid h-11 w-11 place-items-center rounded-full border border-white/15 text-stone-200 transition hover:border-ember hover:text-white cursor-pointer";

  return (
    <section className="mx-auto mt-24 sm:mt-32 max-w-6xl px-4 sm:px-6">
      <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-light text-stone-100">
            {TOOLS.length} Tools in {CATS.length} Categories
          </h2>
          <p className="text-xs sm:text-sm text-haze mt-1">
            Pick a category to explore specialized utilities.
          </p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button aria-label="Scroll categories left" className={arrow} onClick={() => go(-1)}>
            ←
          </button>
          <button aria-label="Scroll categories right" className={arrow} onClick={() => go(1)}>
            →
          </button>
        </div>
      </div>

      {/* Category Large Circular Selectors */}
      <div
        ref={railRef}
        className="no-scrollbar -mx-4 mt-8 flex items-center gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0"
      >
        {CATS.map((c) => {
          const on = c === cat;
          return (
            <button
              key={c}
              aria-pressed={on}
              onClick={() => setCat(c)}
              className={`relative grid shrink-0 place-items-center rounded-full border text-center transition-all duration-300 cursor-pointer ${
                on
                  ? "h-40 w-40 sm:h-48 sm:w-48 border-transparent bg-ember text-white shadow-xl shadow-ember/25 scale-105"
                  : "h-36 w-36 sm:h-44 sm:w-44 border-white/10 bg-white/[0.03] hover:border-ember/60 text-stone-300"
              }`}
            >
              <span>
                <span className="block text-3xl sm:text-4xl">{ICON[c] || "⚡"}</span>
                <span className="mt-2 block text-base sm:text-lg font-medium">{c}</span>
                <span className={`block text-xs ${on ? "text-white/80" : "text-haze"}`}>
                  {TOOLS.filter((t) => t.cat === c).length} tools
                </span>
              </span>
              {on && (
                <span
                  className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-ink text-xs text-white"
                  aria-hidden="true"
                >
                  ↗
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Grid of Tools in Selected Category */}
      <div key={cat} className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t, i) => (
          <Link
            key={t.id}
            to={`/tools/${t.id}`}
            style={{ "--i": i } as React.CSSProperties}
            className="pop spot glass flex items-center gap-4 !rounded-2xl p-4 transition hover:border-ember/60 hover:bg-white/[0.06]"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/5 text-2xl">
              {t.icon}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium text-stone-100 text-sm sm:text-base">
                {t.name}
              </span>
              <span className="block truncate text-xs text-haze">{t.desc}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  ["Select Your Tool", "Search by task or browse categories. Every tool runs in its own dedicated, instant workspace."],
  ["Drop File or Enter Text", "Upload photos, merge PDFs, or paste text. Local utilities process instantly in your browser memory."],
  ["Download & Export", "Save high-resolution files or copy output with one click. Zero accounts, watermarks, or wait times."],
];

export function Steps() {
  const [ref, seen] = useInView(0.3);

  return (
    <section ref={ref} className={`mx-auto mt-28 sm:mt-36 max-w-6xl px-4 sm:px-6 ${seen ? "in" : ""}`}>
      <h2 className="text-center text-3xl sm:text-4xl md:text-5xl font-light text-stone-100">
        How It Works
      </h2>
      <p className="text-center text-xs sm:text-sm text-haze mt-2 max-w-md mx-auto">
        Designed from the ground up for zero friction and instant execution.
      </p>

      <ol className="mt-14 grid items-start gap-10 md:grid-cols-3">
        {STEPS.map(([h, d], i) => (
          <li key={h} className="relative text-center">
            <svg viewBox="0 0 120 120" className="mx-auto h-24 w-24" aria-hidden="true">
              <path
                className="draw"
                style={{ transitionDelay: `${i * 350}ms` }}
                d="M60 8C90 6 114 30 111 62C108 94 84 114 56 111C26 108 7 86 9 56C11 28 34 10 62 11"
                fill="none"
                stroke="#ff5a1f"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <text x="60" y="76" textAnchor="middle" fontSize="48" fill="#f5f1ec" fontWeight="300">
                {i + 1}
              </text>
            </svg>
            {i < 2 && (
              <svg
                className="absolute top-2 hidden md:block"
                style={{ left: "calc(50% + 3.5rem)", width: "calc(100% - 4.5rem)" }}
                viewBox="0 0 200 60"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  className="draw"
                  style={{ transitionDelay: `${i * 350 + 700}ms` }}
                  d="M4 40C50 -6 120 -6 190 34M170 22L192 36L168 46"
                  fill="none"
                  stroke="#f5f1ec"
                  strokeOpacity=".7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
            <h3 className="mt-5 text-lg font-medium text-stone-100">{h}</h3>
            <p className="mx-auto mt-2 max-w-xs text-xs sm:text-sm text-haze leading-relaxed">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const FAQ = [
  ["Is The Quick Toolz really free?", "Yes! Every tool is completely free to use, with no signup, watermark or daily limits."],
  ["Are my files uploaded?", "Not for the browser tools. Image, PDF, text, developer and calculator tools run on your local device. Only tools marked 'Uses our server' send text queries to return a result."],
  ["Why do some tools need our server?", "Currency rates, weather, QR codes, dictionary, translation and AI tools rely on public web services. Our server calls them for you safely so the page stays fast."],
  ["Does it work on my phone?", "Yes! The whole site is built responsive for phones, tablets and laptops, and every tool adapts to your screen width."],
  ["Is the AI private?", "The AI tools send your prompt to an AI service (Google Gemini or a free fallback). Don't paste confidential passwords or personal ID numbers."],
];

export function Faq() {
  return (
    <section className="mx-auto mt-28 sm:mt-36 max-w-3xl px-4 sm:px-6">
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-stone-100 text-center">
        Questions & Answers
      </h2>
      <div className="mt-8 space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="glass group !rounded-2xl px-5 py-4 cursor-pointer">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-stone-200 text-sm sm:text-base">
              <span>{q}</span>
              <span className="text-ember font-bold text-lg transition group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-haze border-t border-white/5 pt-3">
              {a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Cta() {
  return (
    <section className="mx-auto mt-28 sm:mt-36 max-w-6xl px-4 sm:px-6">
      <div className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-black px-6 pb-48 pt-16 text-center sm:px-14 md:pb-64 shadow-2xl">
        <div
          className="absolute inset-x-0 top-0 h-44"
          style={{ background: "radial-gradient(60% 100% at 50% 0%, rgba(255, 90, 31, 0.45), transparent)" }}
          aria-hidden="true"
        />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-light md:text-5xl text-stone-100">
            Need a tool that isn’t here yet?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-xs sm:text-sm text-haze">
            Tell us what you need in your daily workflow. We add new free community tools frequently.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/contact"
              className="btn"
              style={{ boxShadow: "0 0 40px rgba(255, 90, 31, 0.5)" }}
            >
              Suggest a New Tool
            </Link>
            <Link to="/tools" className="rounded-full bg-white px-6 py-3 font-semibold text-stone-900 hover:bg-stone-100 transition text-sm">
              Browse All {TOOLS.length} Tools
            </Link>
          </div>
        </div>

        {/* Orbiting concentric rings */}
        <div
          className="pointer-events-none absolute inset-x-0 -bottom-32 flex justify-center md:-bottom-44"
          aria-hidden="true"
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="ring -ml-20 h-72 w-72 first:ml-0 md:-ml-28 md:h-[26rem] md:w-[26rem]"
              style={{
                animationDuration: `${22 + i * 6}s`,
                animationDirection: i % 2 ? "reverse" : "normal",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
