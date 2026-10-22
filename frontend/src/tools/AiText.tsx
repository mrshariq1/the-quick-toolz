import React, { useState } from "react";
import { get, post } from "../lib/api";
import { ErrorText } from "../components/ui";

interface AiProps {
  task: string;
  label: string;
  max?: number;
  ph: string;
}

function Ai({ task, label, max = 1500, ph }: AiProps) {
  const [t, setT] = useState("");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);

  async function run() {
    if (t.trim().length < 10) return;
    setBusy(true);
    setErr("");
    setOut("");
    try {
      const res = await post("/ai", { task, text: t.trim() });
      setOut(res.text || "");
    } catch (e: any) {
      setErr(e.message || "Failed to process text with AI.");
    }
    setBusy(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="label mb-0" htmlFor="ai">Your input text</label>
          <span className="text-xs text-haze">{t.length} / {max}</span>
        </div>
        <textarea
          id="ai"
          className="field h-48 sm:h-60 text-sm leading-relaxed"
          maxLength={max}
          placeholder={ph}
          value={t}
          onChange={(e) => setT(e.target.value)}
        />
        <button
          className="btn w-full"
          disabled={busy || t.trim().length < 10}
          onClick={run}
        >
          {busy ? "Thinking & writing…" : label}
        </button>
        <ErrorText>{err}</ErrorText>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="label mb-0" htmlFor="ao">AI Output</label>
          {out && <span className="text-xs text-emerald-400 font-medium">Ready</span>}
        </div>
        <textarea
          id="ao"
          readOnly
          className="field h-48 sm:h-60 text-sm leading-relaxed bg-white/[0.03]"
          placeholder="Processed text will appear here..."
          value={out}
        />
        <button
          className="btn2 w-full sm:w-auto"
          disabled={!out}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(out);
              setOk(true);
              setTimeout(() => setOk(false), 2000);
            } catch {
              /* ignore */
            }
          }}
        >
          {ok ? "✓ Copied to clipboard" : "📋 Copy result"}
        </button>
      </div>
    </div>
  );
}

export const Summarize = () => (
  <Ai task="summarize" label="Summarize text" ph="Paste an article, essay, or meeting notes (at least 10 characters)..." />
);

export const Paraphrase = () => (
  <Ai task="paraphrase" label="Rewrite text" ph="Paste the text you want to rephrase with fresh wording..." />
);

export const Grammar = () => (
  <Ai task="grammar" label="Fix grammar & spelling" ph="Paste text with grammatical errors, typos, or awkward punctuation..." />
);

const LANGS: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  ru: "Russian",
  zh: "Chinese",
  ja: "Japanese",
  ar: "Arabic",
  hi: "Hindi",
  ur: "Urdu",
  tr: "Turkish",
};

export function Translator() {
  const [t, setT] = useState("");
  const [from, setFrom] = useState("en");
  const [to, setTo] = useState("es");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);

  async function run() {
    if (!t.trim() || from === to) return;
    setBusy(true);
    setErr("");
    setOut("");
    try {
      const res = await get(`/translate?text=${encodeURIComponent(t.trim())}&from=${from}&to=${to}`);
      setOut(res.text || "");
    } catch (e: any) {
      setErr(e.message || "Translation failed. Try again.");
    }
    setBusy(false);
  }

  const opts = Object.entries(LANGS).map(([c, n]) => (
    <option key={c} value={c}>
      {n}
    </option>
  ));

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <select
            aria-label="From language"
            className="field text-sm"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          >
            {opts}
          </select>
          <button
            type="button"
            aria-label="Swap languages"
            className="btn2 !px-3 !py-2 shrink-0"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
          >
            ⇄
          </button>
          <select
            aria-label="To language"
            className="field text-sm"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          >
            {opts}
          </select>
        </div>
        <textarea
          aria-label="Text to translate"
          className="field h-40 sm:h-52 text-sm leading-relaxed"
          maxLength={500}
          placeholder="Type or paste up to 500 characters to translate..."
          value={t}
          onChange={(e) => setT(e.target.value)}
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-haze">{t.length} / 500</span>
          <button
            className="btn px-6"
            disabled={busy || !t.trim() || from === to}
            onClick={run}
          >
            {busy ? "Translating…" : "Translate"}
          </button>
        </div>
        <ErrorText>{err}</ErrorText>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="label mb-0">Translation</label>
          {out && <span className="text-xs text-emerald-400 font-medium">Ready</span>}
        </div>
        <textarea
          aria-label="Translation output"
          readOnly
          dir="auto"
          className="field h-48 sm:h-60 text-sm leading-relaxed bg-white/[0.03]"
          placeholder="Translation will appear here..."
          value={out}
        />
        <button
          className="btn2 w-full sm:w-auto"
          disabled={!out}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(out);
              setOk(true);
              setTimeout(() => setOk(false), 2000);
            } catch {
              /* ignore */
            }
          }}
        >
          {ok ? "✓ Copied" : "📋 Copy translation"}
        </button>
      </div>
    </div>
  );
}
