import React, { useEffect, useState } from "react";
import { Range, Result, ErrorText } from "../components/ui";

export function Words() {
  const [t, setT] = useState("");
  const words = (t.trim().match(/\S+/g) || []).length;
  const charsNoSpaces = t.replace(/\s+/g, "").length;
  const sentences = (t.match(/[.!?]+(?:\s|$)/g) || []).length;
  const paragraphs = t.split(/\n+/).filter((p) => p.trim().length > 0).length;

  const stats = [
    ["Words", words],
    ["Characters", t.length],
    ["Chars (no space)", charsNoSpaces],
    ["Sentences", sentences],
    ["Paragraphs", paragraphs],
    ["Reading time", words ? `~${Math.max(1, Math.round(words / 200))} min` : "0 min"],
  ];

  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="txt">Type or paste text to count</label>
        <textarea
          id="txt"
          className="field h-44 sm:h-56 text-sm leading-relaxed"
          placeholder="Start typing or paste your content here..."
          value={t}
          onChange={(e) => setT(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map(([l, v]) => (
          <div key={l as string} className="glass p-3 sm:p-4 text-center">
            <div className="text-2xl sm:text-3xl font-light text-stone-100">{v}</div>
            <div className="text-xs text-haze mt-1">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Json() {
  const [t, setT] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);

  const run = (pretty: boolean) => {
    try {
      setT(JSON.stringify(JSON.parse(t), null, pretty ? 2 : undefined));
      setErr("");
    } catch (e: any) {
      setErr(`Invalid JSON: ${e.message}`);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(t);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="json">Paste JSON to format, validate, or minify</label>
        <textarea
          id="json"
          className="field h-64 sm:h-80 font-mono text-xs sm:text-sm"
          placeholder='{"site": "The Quick Toolz", "features": ["fast", "free", "private"]}'
          value={t}
          onChange={(e) => setT(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn" onClick={() => run(true)} disabled={!t.trim()}>
          Format & Beautify
        </button>
        <button type="button" className="btn2" onClick={() => run(false)} disabled={!t.trim()}>
          Minify
        </button>
        <button type="button" className="btn2" onClick={copy} disabled={!t.trim()}>
          {copied ? "✓ Copied" : "📋 Copy"}
        </button>
      </div>
      <ErrorText>{err}</ErrorText>
    </div>
  );
}

export function Password() {
  const [len, setLen] = useState(16);
  const [sym, setSym] = useState(true);
  const [num, setNum] = useState(true);
  const [pw, setPw] = useState("");
  const [copied, setCopied] = useState(false);

  const gen = () => {
    let charset = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
    if (num) charset += "23456789";
    if (sym) charset += "!@#$%^&*-_=+?";
    const a = new Uint32Array(len);
    crypto.getRandomValues(a);
    setPw([...a].map((x) => charset[x % charset.length]).join(""));
    setCopied(false);
  };

  useEffect(gen, [len, sym, num]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pw);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="max-w-md space-y-4">
      <Result className="mb-4 break-all !text-lg sm:!text-xl font-mono text-center tracking-wider text-ember">
        {pw}
      </Result>
      <Range label="Password Length" value={len} min={8} max={64} onChange={setLen} />
      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            className="accent-ember h-4 w-4 rounded"
            checked={sym}
            onChange={(e) => setSym(e.target.checked)}
          />
          <span>Include special characters (!@#$%^&*)</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            className="accent-ember h-4 w-4 rounded"
            checked={num}
            onChange={(e) => setNum(e.target.checked)}
          />
          <span>Include numbers (0-9)</span>
        </label>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" className="btn flex-1" onClick={gen}>
          Generate New
        </button>
        <button type="button" className="btn2 flex-1" onClick={copy}>
          {copied ? "✓ Copied" : "📋 Copy"}
        </button>
      </div>
      <p className="text-xs text-haze">
        Generated securely via cryptographic Web Crypto API in your browser. Nothing is ever sent to a server.
      </p>
    </div>
  );
}
