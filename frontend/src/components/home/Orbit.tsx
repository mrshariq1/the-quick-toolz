import React from "react";
import { Link } from "react-router-dom";
import { TOOLS, byId } from "../../tools/index";

const NODES: [string, number, number][] = [
  ["image-enhancer", 110, 110],
  ["translator", 70, 262],
  ["pdf-merge", 190, 372],
  ["ai-image", 690, 110],
  ["currency", 730, 262],
  ["qr-code", 610, 372],
  ["json-formatter", 290, 52],
  ["word-counter", 510, 52],
];

const PILLS: [string, number, number][] = [
  ["Private", 258, 214],
  ["Fast", 470, 150],
  ["Free", 440, 302],
];

export function Orbit() {
  return (
    <section className="mx-auto mt-20 sm:mt-28 max-w-6xl px-4 sm:px-5">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-light text-stone-100">
          One suite for every everyday task
        </h2>
        <p className="mt-3 text-sm sm:text-base text-haze">
          Images, PDFs, developer formatters, math, and AI live harmoniously side-by-side. Jump between tools without bouncing between ad-heavy websites.
        </p>
      </div>
      <div className="relative mx-auto mt-8 max-w-4xl">
        <svg
          viewBox="0 0 800 440"
          className="w-full"
          role="img"
          aria-label="The Quick Toolz at the centre, connected to tools like Image Enhancer, PDF Merger and Translator"
        >
          <defs>
            <radialGradient id="core" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#ff8a4d" />
              <stop offset=".6" stopColor="#ff5a1f" />
              <stop offset="1" stopColor="#7a2208" />
            </radialGradient>
            <radialGradient id="halo" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#ff5a1f" stopOpacity=".45" />
              <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="400" cy="220" r="190" fill="url(#halo)" />
          {NODES.map(([id, x, y]) => (
            <line
              key={id}
              x1="400"
              y1="220"
              x2={x}
              y2={y}
              stroke="#ff5a1f"
              strokeOpacity=".55"
              strokeWidth="1.5"
              className="flow"
            />
          ))}
          <circle cx="400" cy="220" r="96" fill="none" stroke="#fff" strokeOpacity=".12" />
          <circle cx="400" cy="220" r="66" fill="url(#core)" />
          <text x="400" y="222" textAnchor="middle" dominantBaseline="central" fontSize="46">
            ⚡
          </text>
          {NODES.map(([id, x, y], i) => {
            const t = byId(id);
            if (!t) return null;
            return (
              <g key={id} className="bob" style={{ animationDelay: `${i * -0.7}s` }}>
                <circle cx={x} cy={y} r="35" fill="#14110f" stroke="#fff" strokeOpacity=".18" />
                <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="central" fontSize="26">
                  {t.icon}
                </text>
                <text x={x} y={y + 54} textAnchor="middle" fontSize="13" fill="#a39a90">
                  {t.name}
                </text>
              </g>
            );
          })}
          {PILLS.map(([l, x, y]) => (
            <g key={l}>
              <rect
                x={x}
                y={y}
                width="72"
                height="28"
                rx="14"
                fill="#0d0a08"
                stroke="#ff5a1f"
                strokeOpacity=".6"
              />
              <text
                x={x + 36}
                y={y + 15}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13"
                fill="#f5f1ec"
              >
                {l}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className="text-center mt-6">
        <Link to="/tools" className="btn2 inline-flex items-center gap-2">
          <span>Browse all {TOOLS.length} tools</span>
          <span>→</span>
        </Link>
      </div>
    </section>
  );
}

export function Marquee() {
  const row = [...TOOLS, ...TOOLS];
  const words = [
    "Zero Signup Required",
    "100% In-Browser Privacy",
    "No Watermarks Or Paywalls",
    "Instant GPU & CPU Processing",
    "One-Click Clean Exports",
  ];
  const tick = [...words, ...words, ...words, ...words];
  return (
    <section aria-label="Tools and promises" className="mt-6 overflow-hidden">
      <div className="mq" aria-hidden="true">
        {row.map((t, i) => (
          <Link
            key={i}
            to={`/tools/${t.id}`}
            className="glass mx-1.5 flex shrink-0 items-center gap-2 !rounded-full px-5 py-2.5 text-sm text-stone-200 hover:text-ember transition"
          >
            <span>{t.icon}</span>
            <span>{t.name}</span>
          </Link>
        ))}
      </div>
      <div className="mt-6 border-y border-white/10 bg-black py-4" aria-hidden="true">
        <div className="mq mq-fast rev">
          {tick.map((w, i) => (
            <span
              key={i}
              className="mx-6 flex shrink-0 items-center gap-6 text-lg sm:text-2xl font-bold italic text-stone-200"
            >
              <span className="not-italic text-ember">▲</span>
              {w}
            </span>
          ))}
        </div>
      </div>
      <p className="sr-only">{words.join(". ")}.</p>
    </section>
  );
}
