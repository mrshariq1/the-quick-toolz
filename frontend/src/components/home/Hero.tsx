import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TOOLS, CATS } from "../../tools/index";

const QUICK = [
  ["ai-enhance", "AI Image Enhancer", "Brighten, restore & sharpen", "#3b6cff", "✨"],
  ["pdf-merge", "Merge PDFs", "Combine documents securely", "#8b5cf6", "📄"],
  ["qr-code", "Make a QR Code", "Custom links, Wi-Fi & text", "#ff5a1f", "▦"],
];

const SOURCES = ["Google Gemini", "Canvas GPU", "PDF-Lib", "Frankfurter FX", "Open-Meteo", "QR Server"];

const PLACEHOLDERS = [
  "Try “compress image to 100kb”",
  "Try “merge PDF documents”",
  "Try “enhance old photo with AI”",
  "Try “make QR code for website”",
  "Try “summarize long article”",
  "Try “convert 100 USD to EUR”",
  "Try “convert PNG to WebP”",
  "Try “calculate loan monthly EMI”",
];

const TYPING_WORDS = [
  "Free tools, no signup.",
  "Edit photos in seconds.",
  "Merge PDFs instantly.",
  "Supercharged AI text.",
  "100% private in browser.",
];

export function Hero() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(event.target as Node)) {
        setQ("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Typewriter effect for search placeholder
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [placeholderCharIndex, setPlaceholderCharIndex] = useState(0);
  const [isDeletingPlaceholder, setIsDeletingPlaceholder] = useState(false);

  useEffect(() => {
    const currentTarget = PLACEHOLDERS[placeholderIndex];
    const speed = isDeletingPlaceholder ? 35 : 75;

    const timer = setTimeout(() => {
      if (!isDeletingPlaceholder) {
        if (placeholderCharIndex < currentTarget.length) {
          setPlaceholderCharIndex((prev) => prev + 1);
        } else {
          setTimeout(() => setIsDeletingPlaceholder(true), 2000);
        }
      } else {
        if (placeholderCharIndex > 0) {
          setPlaceholderCharIndex((prev) => prev - 1);
        } else {
          setIsDeletingPlaceholder(false);
          setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDERS.length);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [placeholderIndex, placeholderCharIndex, isDeletingPlaceholder]);

  // Typewriter effect for headline accent
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeletingWord, setIsDeletingWord] = useState(false);

  useEffect(() => {
    const currentWord = TYPING_WORDS[wordIndex];
    const speed = isDeletingWord ? 40 : 80;

    const timer = setTimeout(() => {
      if (!isDeletingWord) {
        if (charIndex < currentWord.length) {
          setCharIndex((prev) => prev + 1);
        } else {
          setTimeout(() => setIsDeletingWord(true), 2500);
        }
      } else {
        if (charIndex > 0) {
          setCharIndex((prev) => prev - 1);
        } else {
          setIsDeletingWord(false);
          setWordIndex((prev) => (prev + 1) % TYPING_WORDS.length);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [wordIndex, charIndex, isDeletingWord]);

  const currentPlaceholder = PLACEHOLDERS[placeholderIndex].substring(0, placeholderCharIndex);
  const currentWordDisplay = TYPING_WORDS[wordIndex].substring(0, charIndex);

  const term = q.trim().toLowerCase();
  const hits = term
    ? TOOLS.filter((t) => (t.name + " " + t.desc + " " + t.cat).toLowerCase().includes(term)).slice(0, 5)
    : [];

  return (
    <section className="relative overflow-hidden px-4 pb-36 pt-12 text-center sm:px-5 md:pb-48 md:pt-20">
      <div className="stars" aria-hidden="true" />
      <div className="arc" aria-hidden="true" />

      {/* Subtle modern ambient backdrop glow without obstructing text */}
      <div
        className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 w-[650px] max-w-full h-[360px] bg-gradient-to-tr from-ember/15 via-purple-600/10 to-transparent blur-3xl opacity-75"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl z-10">
        <Link
          to="/tools/ai-enhance"
          className="glass mb-8 inline-flex items-center gap-3 !rounded-full py-1.5 pl-5 pr-1.5 text-xs sm:text-sm hover:border-ember/50 transition-all shadow-lg group"
        >
          <span className="text-stone-300 group-hover:text-white transition">
            ✨ <strong className="text-white font-medium">Now Live:</strong> AI Image Enhancer, Summarizer & {TOOLS.length}+ Utilities
          </span>
          <span className="rounded-full bg-ember px-3 py-1 text-xs font-semibold text-white shadow-sm group-hover:brightness-110">
            Try now →
          </span>
        </Link>

        {/* Main Headline with clean breathing room and typewriter animation */}
        <h1 className="text-[2.6rem] font-light leading-[1.08] tracking-tight sm:text-6xl md:text-7xl text-stone-100 max-w-3xl mx-auto">
          <span>Small jobs, done in seconds.</span>
          <span className="block min-h-[1.25em] text-ember font-normal mt-1">
            {currentWordDisplay}
            <span className="inline-block w-[3px] h-[0.9em] ml-1 bg-ember align-middle animate-pulse" />
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-sm sm:text-base md:text-lg text-haze leading-relaxed">
          Instantly convert files, enhance images, merge PDFs, generate AI art, and calculate anything. 100% private in your browser with zero sign-up friction.
        </p>

        {/* Search form with colorful gradient border (gborder) and smooth zero-outline focus */}
        <form
          role="search"
          ref={formRef}
          className="gborder relative mx-auto mt-9 max-w-2xl text-left"
          onSubmit={(e) => {
            e.preventDefault();
            if (hits[0]) nav(`/tools/${hits[0].id}`);
          }}
        >
          <label htmlFor="ask" className="sr-only">
            Search tools
          </label>
          <input
            id="ask"
            type="text"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={q ? "" : currentPlaceholder}
            className="w-full bg-transparent px-5 sm:px-6 pt-5 pb-2 text-base sm:text-lg text-stone-100 border-0 outline-none ring-0 shadow-none focus:outline-none focus:ring-0 focus:border-0 placeholder:text-haze/60"
          />
          <div className="flex items-center justify-between px-4 pb-4 pt-1">
            <div className="flex flex-wrap gap-2 text-xs text-haze">
              <span className="rounded-lg border border-white/10 px-2.5 sm:px-3 py-1 text-stone-300">
                ⚡ {TOOLS.length} tools
              </span>
              <span className="rounded-lg border border-white/10 px-2.5 sm:px-3 py-1 text-stone-300">
                🔒 100% In-Browser Privacy
              </span>
              <span className="rounded-lg border border-white/10 px-2.5 sm:px-3 py-1 hidden sm:inline-block text-stone-300">
                ✨ Zero Signup
              </span>
            </div>
            <button
              type="submit"
              aria-label="Open the first match"
              className="grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-xl bg-ember text-base sm:text-lg text-white transition hover:brightness-110 cursor-pointer shadow-md shadow-ember/30 shrink-0 ml-2"
            >
              ➤
            </button>
          </div>

          {/* Autocomplete dropdown */}
          {term && (
            <ul className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-3xl border border-white/15 bg-[#14110f]/98 p-2 backdrop-blur shadow-2xl">
              {hits.length ? (
                hits.map((t) => (
                  <li key={t.id}>
                    <Link
                      to={`/tools/${t.id}`}
                      className="flex items-center gap-3 rounded-2xl px-4 py-2.5 hover:bg-white/10 transition"
                    >
                      <span className="w-6 text-center text-lg">{t.icon}</span>
                      <span className="font-medium text-stone-200 text-sm">{t.name}</span>
                      <span className="ml-auto hidden text-xs text-haze sm:block">{t.cat}</span>
                    </Link>
                  </li>
                ))
              ) : (
                <li className="px-4 py-3 text-sm text-haze">
                  No tool matches “{q}”. Try another keyword like &quot;pdf&quot; or &quot;image&quot;.
                </li>
              )}
            </ul>
          )}
        </form>

        {/* Quick Category Navigation Pills */}
        <div className="mx-auto mt-4 flex max-w-2xl flex-wrap justify-center gap-1.5 sm:gap-2">
          <Link
            to="/tools"
            className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-stone-200 backdrop-blur transition hover:border-ember/70 hover:text-white hover:bg-ember/20"
          >
            ⚡ All {TOOLS.length} Tools
          </Link>
          {CATS.map((c) => (
            <Link
              key={c}
              to={`/tools?cat=${encodeURIComponent(c)}`}
              className="rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs text-haze backdrop-blur transition hover:border-ember/60 hover:text-white hover:bg-white/5"
            >
              {c}
            </Link>
          ))}
        </div>

        {/* Trending Suggestions */}
        <div className="mx-auto mt-3 flex max-w-xl flex-wrap items-center justify-center gap-1.5 text-xs text-haze">
          <span className="text-[11px] uppercase tracking-wider text-haze/60 mr-1">Trending:</span>
          {[
            ["ai-enhance", "✨ AI Enhancer"],
            ["pdf-merge", "📄 PDF Merge"],
            ["qr-code", "▦ QR Code"],
            ["image-compressor", "🗜️ Compress"],
            ["currency-converter", "💱 Currency"],
          ].map(([id, label]) => (
            <Link
              key={id}
              to={`/tools/${id}`}
              className="rounded-md px-2 py-0.5 text-stone-300 hover:text-ember transition hover:bg-white/5"
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Quick Launch Cards */}
        <div className="mx-auto mt-6 grid max-w-2xl gap-3 text-left sm:grid-cols-3">
          {QUICK.map(([id, h, d, c, ic]) => (
            <Link
              key={id}
              to={`/tools/${id}`}
              className="glass flex items-center gap-3 !rounded-2xl p-3.5 transition hover:border-white/30 hover:bg-white/[0.06] group"
            >
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg text-white shadow-md group-hover:scale-105 transition"
                style={{ background: c }}
              >
                {ic}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-stone-200 group-hover:text-white transition">
                  {h}
                </span>
                <span className="block truncate text-xs text-haze">{d}</span>
              </span>
            </Link>
          ))}
        </div>


        {/* Open Tech Stack / Services */}
        <p className="mt-14 sm:mt-16 text-xs sm:text-sm text-haze">
          Powered by modern WebAssembly, GPU Canvas, and Open Web Services
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-base sm:text-lg text-white/45">
          {SOURCES.map((s, i) => (
            <span
              key={s}
              className={[
                "font-semibold",
                "font-light italic",
                "font-bold tracking-tight",
                "font-medium",
                "font-light",
                "font-semibold italic",
              ][i]}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
