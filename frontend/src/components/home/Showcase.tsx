import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useInView } from "../../lib/useInView";
import { TOOLS } from "../../tools/index";

function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [ref, seen] = useInView(0.5);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf: number;
    let t0: number | undefined;
    const step = (t: number) => {
      if (t0 === undefined) t0 = t;
      const p = Math.min(1, (t - t0) / 1400);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, to]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

export function Stats() {
  const priv = TOOLS.filter((t) => t.where === "browser").length;
  const items: [number, string, string, string][] = [
    [TOOLS.length, "+", "Free Handcrafted Tools", "Everyday utilities for work & school"],
    [priv, "", "100% In-Browser Private", "Zero files or images sent to servers"],
    [0, "", "Signups or Credit Cards", "Instant access without accounts"],
  ];

  return (
    <section className="mx-auto mt-20 sm:mt-28 max-w-6xl px-4 sm:px-6">
      <div
        className="glass p-6 sm:p-10 border-white/10 shadow-2xl"
        style={{
          background: "linear-gradient(160deg, rgba(255,90,31,.12), rgba(255,255,255,.02) 45%)",
        }}
      >
        <div className="grid gap-6 md:grid-cols-[240px_1fr] items-center">
          <div className="flex items-start gap-3 text-xs sm:text-sm text-haze">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5" aria-hidden="true">
              🌐
            </span>
            <p className="max-w-[13rem]">Built for instant tasks on phone, tablet or desktop.</p>
          </div>
          <p className="text-xl sm:text-3xl md:text-4xl font-light leading-snug md:text-right text-stone-100">
            A private utility suite that respects your time{" "}
            <span className="text-haze">and keeps your data strictly on your device.</span>
          </p>
        </div>

        <div className="mt-12 sm:mt-16 grid gap-8 sm:gap-10 grid-cols-1 sm:grid-cols-3">
          {items.map(([n, s, l, sub]) => (
            <div key={l} className="border-t border-white/10 pt-4">
              <div className="font-pixel text-6xl sm:text-7xl md:text-8xl text-ember font-normal">
                <Count to={n} suffix={s} />
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm sm:text-base font-medium text-stone-200">
                <span className="h-2 w-2 rounded-full bg-ember shrink-0 animate-pulse" />
                <span>{l}</span>
              </div>
              <div className="text-xs text-haze mt-1">{sub}</div>
              <div className="mt-3 h-0.5 w-full bg-gradient-to-r from-ember to-transparent opacity-60" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="mx-1 inline-grid h-8 min-w-8 place-items-center rounded-lg bg-ember px-2 align-middle text-sm text-white md:h-11 md:min-w-11 md:text-xl shadow-md">
    {children}
  </span>
);

export function Features() {
  return (
    <section className="mx-auto mt-28 sm:mt-36 max-w-6xl px-4 sm:px-6">
      <h2 className="max-w-4xl text-2xl sm:text-4xl md:text-6xl font-light leading-[1.3] md:leading-[1.2] text-stone-100">
        Built <Chip>⚡</Chip> to be blazing fast{" "}
        <span className="text-haze">
          and private, with zero installation <Chip>🔒</Chip> and no paywalls.
        </span>
      </h2>

      <div className="mt-12 grid items-start gap-6 md:grid-cols-3">
        {/* Card 1 */}
        <div className="glass p-5 !rounded-3xl border-white/10 hover:border-white/20 transition">
          <div className="relative h-64 sm:h-72 overflow-hidden rounded-2xl bg-[#dcebea] text-stone-900" aria-hidden="true">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
              <div className="slide-x pl-6">
                {["Images", "PDFs", "Text", "Code", "Numbers", "Colors", "AI Art", "QR"].map((p, i) => (
                  <span
                    key={p}
                    className={`shrink-0 rounded-full px-6 py-2.5 font-medium text-sm shadow-sm ${
                      i % 2 ? "border border-stone-900/30 bg-white/60" : "bg-ember text-white"
                    }`}
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div className="absolute inset-y-0 left-1/2 w-px bg-stone-900/20" />
          </div>
          <h3 className="mt-5 text-lg font-medium text-stone-100">Private by Architecture</h3>
          <p className="mt-1 text-xs sm:text-sm text-haze leading-relaxed">
            Image compression, PDF merging, text editing, and calculators execute directly in your browser memory. Your files never get uploaded to any third-party server.
          </p>
        </div>

        {/* Card 2 */}
        <div className="glass p-5 !rounded-3xl border-white/10 hover:border-white/20 transition">
          <Link
            to="/tools/ai-enhance"
            className="flex items-center justify-between rounded-2xl bg-ember px-5 py-3.5 font-semibold text-white text-sm shadow-md shadow-ember/25 hover:brightness-110 transition"
          >
            <span>Explore AI Suite</span>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-stone-950 text-xs" aria-hidden="true">
              ↗
            </span>
          </Link>
          <div className="relative mt-3 grid h-52 sm:h-60 place-items-center overflow-hidden rounded-2xl bg-[#dcebea] text-stone-900" aria-hidden="true">
            <div className="orb grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-ember to-[#7a2208] text-3xl text-white shadow-xl">
              ✦
            </div>
            <div className="float absolute bottom-6 rounded-full bg-stone-950 px-4 py-1.5 text-xs text-white shadow-lg">
              Enhanced & Sharpened in 1s
            </div>
          </div>
          <h3 className="mt-5 text-lg font-medium text-stone-100">Clean, Supercharged AI</h3>
          <p className="mt-1 text-xs sm:text-sm text-haze leading-relaxed">
            Generate custom imagery, enhance and restore photographs, summarize lengthy articles, and translate languages. Clean output with a single click.
          </p>
        </div>

        {/* Card 3 */}
        <div className="glass p-5 !rounded-3xl border-white/10 hover:border-white/20 transition">
          <div className="relative grid h-64 sm:h-72 place-items-center overflow-hidden rounded-2xl bg-[#dcebea] text-stone-900" aria-hidden="true">
            <svg viewBox="0 0 200 200" className="spin-slow absolute h-60 w-60">
              <path id="circ" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" fill="none" />
              <text fontSize="14" letterSpacing="3" fill="#070605" fontWeight="600">
                <textPath href="#circ">Convert • Compress • Resize • Merge • Format • </textPath>
              </text>
            </svg>
            <span className="text-4xl text-ember font-bold">✱</span>
            <span className="absolute bottom-6 left-6 -rotate-12 rounded-full bg-stone-900/10 px-4 py-1.5 text-xs font-medium">
              JPG
            </span>
            <span className="absolute bottom-12 right-6 rotate-12 rounded-full bg-stone-900/10 px-4 py-1.5 text-xs font-medium">
              WebP
            </span>
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 -rotate-3 rounded-full bg-stone-900/10 px-4 py-1.5 text-xs font-medium">
              PNG
            </span>
          </div>
          <h3 className="mt-5 text-lg font-medium text-stone-100">Zero-Friction Converters</h3>
          <p className="mt-1 text-xs sm:text-sm text-haze leading-relaxed">
            Shrink image sizes, convert media formats, calculate finances, and check live currency exchanges. No watermarks and no daily limits.
          </p>
        </div>
      </div>
    </section>
  );
}

function Scene() {
  return (
    <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2a5a" />
          <stop offset=".55" stopColor="#ff7a3c" />
          <stop offset="1" stopColor="#ffd08a" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sky)" />
      <circle cx="560" cy="250" r="64" fill="#fff1c9" />
      <path d="M0 320 L130 210 L230 290 L360 180 L520 320 L640 240 L800 330 V450 H0Z" fill="#2b1a3a" />
      <path d="M0 380 L160 300 L300 370 L460 290 L620 372 L800 310 V450 H0Z" fill="#150d22" />
      <rect y="400" width="800" height="50" fill="#0b0716" opacity=".6" />
    </svg>
  );
}

const Sl: React.FC<{ l: string; v: number; on: (val: number) => void }> = ({ l, v, on }) => (
  <label className="mb-4 block text-xs sm:text-sm">
    <span className="flex justify-between text-haze mb-1">
      <span className="text-stone-300">{l}</span>
      <span className="font-mono text-ember font-semibold">{v}%</span>
    </span>
    <input
      type="range"
      min="50"
      max="170"
      value={v}
      onChange={(e) => on(+e.target.value)}
      className="w-full accent-ember cursor-pointer"
    />
  </label>
);

const Note: React.FC<{ tag: string; cls: string; children: React.ReactNode }> = ({
  tag,
  cls,
  children,
}) => (
  <div className={`float absolute z-10 hidden max-w-[14rem] rounded-2xl bg-ember p-4 text-xs font-medium text-white shadow-2xl lg:block border border-white/20 ${cls}`}>
    <span className="mb-2 block w-fit rounded bg-black/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">{tag}</span>
    {children}
  </div>
);

export function Demo() {
  const [pos, setPos] = useState(50);
  const [b, setB] = useState(115);
  const [c, setC] = useState(115);
  const [s, setS] = useState(140);

  return (
    <section className="relative mx-auto mt-28 sm:mt-36 max-w-6xl px-4 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-light text-stone-100">
          Try the Live Enhancer Demo
        </h2>
        <p className="mt-3 text-xs sm:text-sm text-haze leading-relaxed">
          Drag the center divider left and right to compare. Adjust the sliders to see real-time Canvas filter processing.
        </p>
      </div>

      <div className="relative mt-12">
        <Note tag="Interactive" cls="-left-6 -top-6">
          Drag the split divider left and right to inspect the changes.
        </Note>
        <Note tag="Live Filters" cls="-right-6 top-1/3">
          Tweak brightness and saturation sliders to preview instant adjustments.
        </Note>
        <Note tag="100% Client-Side" cls="-bottom-6 left-10">
          Processed entirely within your GPU memory.
        </Note>

        <div className="glass overflow-hidden !rounded-[2rem] border-white/15 shadow-2xl" style={{ boxShadow: "0 40px 120px rgba(255,90,31,.18)" }}>
          {/* Mock Browser Header */}
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3 bg-black/40">
            <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <i className="h-3 w-3 rounded-full bg-[#28c840]" />
            <span className="ml-4 truncate text-xs text-haze font-mono">The Quick Toolz / Image Enhancer Simulator</span>
          </div>

          <div className="md:grid md:grid-cols-[190px_1fr]">
            <aside className="hidden border-r border-white/10 p-4 text-xs md:block space-y-1 bg-black/20">
              {["Image Enhancer", "PDF Tools", "AI Generation", "Text Formatter", "Calculators"].map((x, i) => (
                <div
                  key={x}
                  className={`rounded-xl px-3 py-2 font-medium ${
                    i === 0 ? "bg-ember/20 text-white border border-ember/30" : "text-haze"
                  }`}
                >
                  {x}
                </div>
              ))}
            </aside>

            <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1fr_250px]">
              {/* Interactive Before / After Canvas */}
              <div className="relative aspect-video select-none overflow-hidden rounded-2xl bg-black border border-white/10 shadow-inner">
                <div className="absolute inset-0" style={{ filter: "brightness(.85) contrast(.85) saturate(.6)" }}>
                  <Scene />
                </div>
                <div
                  className="absolute inset-0"
                  style={{
                    clipPath: `inset(0 0 0 ${pos}%)`,
                    filter: `brightness(${b}%) contrast(${c}%) saturate(${s}%)`,
                  }}
                >
                  <Scene />
                </div>
                <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-lg" style={{ left: pos + "%" }}>
                  <span className="absolute top-1/2 -ml-4 -mt-4 grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-bold text-stone-900 shadow-xl">
                    ↔
                  </span>
                </div>
                <span className="absolute left-3 top-3 rounded-full bg-black/70 backdrop-blur px-3 py-1 text-xs text-white border border-white/10">
                  Before
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-ember px-3 py-1 text-xs text-white font-medium shadow-md">
                  After
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={pos}
                  onChange={(e) => setPos(+e.target.value)}
                  aria-label="Compare before and after"
                  className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                />
              </div>

              {/* Slider Controls */}
              <div className="flex flex-col justify-between">
                <div className="space-y-1">
                  <Sl l="Brightness" v={b} on={setB} />
                  <Sl l="Contrast" v={c} on={setC} />
                  <Sl l="Saturation" v={s} on={setS} />
                </div>
                <Link to="/tools/image-enhancer" className="btn mt-4 w-full text-xs sm:text-sm font-semibold">
                  Launch Full Image Enhancer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
