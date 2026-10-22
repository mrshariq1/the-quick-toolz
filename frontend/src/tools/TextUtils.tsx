import React, { useEffect, useState } from "react";
import { Num, Result } from "../components/ui";

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      className="btn2 !px-4 !py-2 text-sm"
      disabled={!text}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        } catch {
          /* ignore */
        }
      }}
    >
      {ok ? "✓ Copied" : "📋 Copy result"}
    </button>
  );
}

interface TxProps {
  modes?: [string, string][];
  run: (t: string, m?: string) => string;
  ph: string;
}

function Tx({ modes, run, ph }: TxProps) {
  const [t, setT] = useState("");
  const [m, setM] = useState(modes?.[0]?.[0] || "");
  let out = "";
  try {
    out = t ? run(t, m) : "";
  } catch {
    out = "That input cannot be converted.";
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <label className="label" htmlFor="in">Input</label>
        <textarea
          id="in"
          className="field h-44 sm:h-56 text-sm"
          placeholder={ph}
          value={t}
          onChange={(e) => setT(e.target.value)}
        />
        {modes && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {modes.map(([k, l]) => (
              <button
                key={k}
                type="button"
                aria-pressed={m === k}
                onClick={() => setM(k)}
                className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition ${
                  m === k
                    ? "border-ember bg-ember/15 text-white shadow-sm"
                    : "border-white/10 text-haze hover:border-white/20 hover:text-white"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="space-y-3">
        <label className="label" htmlFor="out">Result</label>
        <textarea
          id="out"
          readOnly
          className="field h-44 sm:h-56 text-sm bg-white/[0.03]"
          value={out}
          placeholder="Converted result appears here..."
        />
        <div>
          <CopyBtn text={out} />
        </div>
      </div>
    </div>
  );
}

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) || [];
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export const CaseConverter = () => (
  <Tx
    ph="Type or paste text to convert casing..."
    modes={[
      ["u", "UPPERCASE"],
      ["l", "lowercase"],
      ["t", "Title Case"],
      ["s", "Sentence case"],
      ["c", "camelCase"],
      ["sn", "snake_case"],
      ["k", "kebab-case"],
    ]}
    run={(t, m) => {
      switch (m) {
        case "u":
          return t.toUpperCase();
        case "l":
          return t.toLowerCase();
        case "t":
          return t.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
        case "s":
          return t.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase());
        case "c":
          return words(t)
            .map((w, i) => (i ? cap(w) : w))
            .join("");
        case "sn":
          return words(t).join("_");
        case "k":
          return words(t).join("-");
        default:
          return t;
      }
    }}
  />
);

export const LineTools = () => (
  <Tx
    ph="Enter items, one per line..."
    modes={[
      ["u", "Remove duplicates"],
      ["a", "Sort A–Z"],
      ["z", "Sort Z–A"],
      ["r", "Reverse order"],
      ["e", "Remove empty lines"],
    ]}
    run={(t, m) => {
      const lines = t.split("\n");
      switch (m) {
        case "u":
          return [...new Set(lines)].join("\n");
        case "a":
          return [...lines].sort((x, y) => x.localeCompare(y)).join("\n");
        case "z":
          return [...lines].sort((x, y) => y.localeCompare(x)).join("\n");
        case "r":
          return [...lines].reverse().join("\n");
        case "e":
          return lines.filter((x) => x.trim()).join("\n");
        default:
          return t;
      }
    }}
  />
);

export const Slug = () => (
  <Tx
    ph="My First Awesome Blog Post 2026!"
    run={(t) =>
      t
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    }
  />
);

export const Base64 = () => (
  <Tx
    ph="Enter text to encode or Base64 string to decode..."
    modes={[
      ["e", "Encode to Base64"],
      ["d", "Decode from Base64"],
    ]}
    run={(t, m) => {
      if (m === "e") {
        return btoa(unescape(encodeURIComponent(t)));
      }
      return decodeURIComponent(escape(atob(t.trim())));
    }}
  />
);

export const UrlCode = () => (
  <Tx
    ph="Enter raw text or percent-encoded URL..."
    modes={[
      ["e", "URL Encode"],
      ["d", "URL Decode"],
    ]}
    run={(t, m) => (m === "e" ? encodeURIComponent(t) : decodeURIComponent(t))}
  />
);

const BANK = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum".split(" ");

export function Lorem() {
  const [n, setN] = useState(3);
  const [seed, setSeed] = useState(1);

  let s = seed;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };

  const para = (first: boolean) => {
    const w = Array.from({ length: 40 + Math.floor(r() * 30) }, () => BANK[Math.floor(r() * BANK.length)]);
    if (first) w.splice(0, 5, ...BANK.slice(0, 5));
    const t = w.join(" ");
    return cap(t) + ".";
  };

  const text = Array.from({ length: n }, (_, i) => para(i === 0)).join("\n\n");

  return (
    <div className="max-w-2xl space-y-4">
      <Num
        label="Number of paragraphs (1 to 20)"
        min="1"
        max="20"
        value={n}
        onChange={(e) => setN(Math.min(20, Math.max(1, +e.target.value || 1)))}
      />
      <textarea readOnly className="field h-64 text-sm leading-relaxed" value={text} aria-label="Generated text" />
      <div className="flex gap-3">
        <button type="button" className="btn2" onClick={() => setSeed(Math.floor(Math.random() * 1e6) + 1)}>
          🎲 Shuffle
        </button>
        <CopyBtn text={text} />
      </div>
    </div>
  );
}

export function Hash() {
  const [t, setT] = useState("");
  const [alg, setAlg] = useState("SHA-256");
  const [out, setOut] = useState("");

  useEffect(() => {
    if (!t) {
      setOut("");
      return;
    }
    crypto.subtle
      .digest(alg, new TextEncoder().encode(t))
      .then((b) => setOut([...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("")))
      .catch(() => setOut("Hashing error"));
  }, [t, alg]);

  return (
    <div className="max-w-2xl space-y-4">
      <textarea
        className="field h-32 text-sm"
        aria-label="Text to hash"
        placeholder="Type or paste text to compute cryptographic hash..."
        value={t}
        onChange={(e) => setT(e.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        {["SHA-1", "SHA-256", "SHA-512"].map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={alg === a}
            onClick={() => setAlg(a)}
            className={`rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium ${
              alg === a ? "border-ember bg-ember/15 text-white" : "border-white/10 text-haze"
            }`}
          >
            {a}
          </button>
        ))}
      </div>
      <Result className="break-all !text-xs sm:!text-sm font-mono">{out || "Hash appears here"}</Result>
      <CopyBtn text={out} />
    </div>
  );
}

export function Uuid() {
  const [n, setN] = useState(5);
  const [list, setList] = useState<string[]>([]);
  const gen = () => setList(Array.from({ length: n }, () => crypto.randomUUID()));
  useEffect(gen, [n]);

  return (
    <div className="max-w-xl space-y-4">
      <Num
        label="Count (1 to 30)"
        min="1"
        max="30"
        value={n}
        onChange={(e) => setN(Math.min(30, Math.max(1, +e.target.value || 1)))}
      />
      <textarea readOnly className="field h-48 font-mono text-xs sm:text-sm" aria-label="UUIDs" value={list.join("\n")} />
      <div className="flex gap-3">
        <button type="button" className="btn" onClick={gen}>
          Generate again
        </button>
        <CopyBtn text={list.join("\n")} />
      </div>
    </div>
  );
}

function hexToRgb(h: string): [number, number, number] | null {
  h = h.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const n = parseInt(h, 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function rgbToHsl([r, g, b]: [number, number, number]): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    d = mx - mn;
  let h = 0,
    s = 0;
  const l = (mx + mn) / 2;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export function Color() {
  const [hex, setHex] = useState("#ff5a1f");
  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(rgb) : null;

  return (
    <div className="grid max-w-2xl gap-6 md:grid-cols-[180px_1fr]">
      <div>
        <div
          className="h-36 rounded-3xl border border-white/10 shadow-lg transition"
          style={{ background: rgb ? hex : "transparent" }}
        />
        <input
          type="color"
          aria-label="Pick a color"
          className="mt-3 h-11 w-full cursor-pointer rounded-xl bg-transparent"
          value={rgb ? "#" + rgb.map((x) => x.toString(16).padStart(2, "0")).join("") : "#ff5a1f"}
          onChange={(e) => setHex(e.target.value)}
        />
      </div>
      <div className="space-y-3">
        <div>
          <label className="label" htmlFor="hx">HEX Code</label>
          <input id="hx" className="field font-mono" value={hex} onChange={(e) => setHex(e.target.value)} />
        </div>
        <Result className="!text-base sm:!text-lg font-mono">
          {rgb ? `rgb(${rgb.join(", ")})` : "Enter a valid HEX like #ff5a1f"}
        </Result>
        {hsl && (
          <Result className="!text-base sm:!text-lg font-mono">
            {`hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`}
          </Result>
        )}
      </div>
    </div>
  );
}

export function Timestamp() {
  const [u, setU] = useState(String(Math.floor(Date.now() / 1000)));
  const [d, setD] = useState("");

  const date =
    u !== "" && Number.isFinite(+u) ? new Date(+u * (String(Math.abs(+u)).length > 11 ? 1 : 1000)) : null;
  const back = d ? Math.floor(new Date(d).getTime() / 1000) : null;

  return (
    <div className="grid max-w-3xl gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <Num label="Unix timestamp (seconds)" value={u} onChange={(e) => setU(e.target.value)} />
        <Result className="!text-sm sm:!text-base">
          {date && !isNaN(date.getTime()) ? (
            <>
              <div className="font-medium text-stone-200">{date.toUTCString()}</div>
              <div className="mt-1 text-xs text-haze">{date.toLocaleString()} (local time)</div>
            </>
          ) : (
            "Enter a valid Unix timestamp"
          )}
        </Result>
        <button type="button" className="btn2" onClick={() => setU(String(Math.floor(Date.now() / 1000)))}>
          Set to Current Time
        </button>
      </div>

      <div className="space-y-3">
        <label className="block">
          <span className="label">Date and time selector</span>
          <input
            type="datetime-local"
            className="field"
            value={d}
            onChange={(e) => setD(e.target.value)}
          />
        </label>
        <Result className="!text-base font-mono">
          {Number.isFinite(back) && back !== null ? `${back} (seconds)` : "Select a date above"}
        </Result>
      </div>
    </div>
  );
}
