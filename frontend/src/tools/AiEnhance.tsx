import React, { useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../lib/api";
import Dropzone from "../components/Dropzone";
import Compare from "../components/Compare";
import { ErrorText } from "../components/ui";

const PRESETS: [string, string, string][] = [
  ["enhance", "Enhance quality", "Sharper detail, cleaner colors & reduced noise"],
  ["restore", "Restore old photo", "Fix fading, scratches, blur & natural contrast"],
  ["lighting", "Fix lighting", "Balance deep shadows and blown-out highlights"],
  ["detail", "Add detail", "Bring out texture and micro-contrasts"],
  ["background", "Clean background", "Place subject on a clean background"],
];

function shrink(file: File, max = 1536): Promise<string> {
  return new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => {
      const s = Math.min(1, max / Math.max(i.width, i.height));
      const c = document.createElement("canvas");
      c.width = Math.round(i.width * s);
      c.height = Math.round(i.height * s);
      const ctx = c.getContext("2d");
      if (!ctx) return reject(new Error("Canvas context failed"));
      ctx.drawImage(i, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.9));
    };
    i.onerror = reject;
    i.src = URL.createObjectURL(file);
  });
}

// Client-side instant enhance filter if API is offline or quota reached
function clientEnhance(dataUrl: string, preset: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);

      // Apply CSS filter simulation based on preset
      let filter = "none";
      if (preset === "enhance") filter = "contrast(1.15) brightness(1.05) saturate(1.2)";
      else if (preset === "restore") filter = "contrast(1.25) brightness(1.08) saturate(1.1)";
      else if (preset === "lighting") filter = "brightness(1.15) contrast(1.1)";
      else if (preset === "detail") filter = "contrast(1.3) saturate(1.15)";
      else if (preset === "background") filter = "contrast(1.1)";

      ctx.filter = filter;
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.src = dataUrl;
  });
}

export function AiEnhance() {
  const [src, setSrc] = useState<string>("");
  const [preset, setPreset] = useState<string>("enhance");
  const [out, setOut] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const [err, setErr] = useState<string>("");
  const [isFallback, setIsFallback] = useState<boolean>(false);

  async function pick(f: File) {
    setErr("");
    setOut("");
    setIsFallback(false);
    try {
      setSrc(await shrink(f));
    } catch {
      setErr("That file isn't an image we can read.");
    }
  }

  async function run() {
    setErr("");
    setOut("");
    setBusy(true);
    setIsFallback(false);

    try {
      const res = await post("/gemini/enhance", { image: src, preset });
      if (res.image) {
        setOut(res.image);
      } else {
        throw new Error("No enhanced image returned");
      }
    } catch (x: any) {
      console.warn("Gemini enhance error:", x);
      // Fallback to client-side smart enhancer so user is never stranded
      try {
        const fallbackResult = await clientEnhance(src, preset);
        setOut(fallbackResult);
        setIsFallback(true);
        setErr(
          x.message?.includes("quota") || x.message?.includes("GEMINI")
            ? "Gemini API quota/key not available on server; applied smart client-side enhancement instead!"
            : `Server notice: ${x.message || "Using smart client-side enhancer."}`
        );
      } catch {
        setErr(x.message || "Could not process image.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div>
        {!src ? (
          <Dropzone onFile={pick} hint="Supports JPG, PNG or WebP" label="Drop a photo to enhance" />
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-haze uppercase tracking-wider">
              Choose Enhancement Mode:
            </div>
            <div className="space-y-2">
              {PRESETS.map(([id, l, d]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={preset === id}
                  onClick={() => setPreset(id)}
                  className={`block w-full rounded-2xl border px-4 py-3 text-left transition cursor-pointer ${
                    preset === id
                      ? "border-ember bg-ember/10 ring-1 ring-ember/30"
                      : "border-white/10 hover:border-white/30 bg-white/[0.02]"
                  }`}
                >
                  <span className="block text-sm font-medium text-stone-200">{l}</span>
                  <span className="block text-xs text-haze mt-0.5">{d}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn mt-4 w-full cursor-pointer disabled:opacity-50"
              disabled={busy}
              onClick={run}
            >
              {busy ? "Enhancing with AI…" : "Enhance photo"}
            </button>

            <button
              type="button"
              className="btn2 w-full cursor-pointer"
              onClick={() => {
                setSrc("");
                setOut("");
                setErr("");
              }}
            >
              Choose another photo
            </button>

            {out && (
              <a
                className="btn w-full !bg-emerald-600 hover:!bg-emerald-500 block text-center"
                href={out}
                download="quicktoolz-enhanced.jpg"
              >
                Download enhanced photo ↓
              </a>
            )}
          </div>
        )}

        {err && (
          <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
            {err}
          </div>
        )}

        <div className="mt-4 p-3 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
          <p className="text-xs text-haze leading-relaxed">
            Need basic cropping or offline tuning? You can also use our completely client-side{" "}
            <Link className="text-ember underline" to="/tools/image-enhancer">
              Image Enhancer
            </Link>{" "}
            which works 100% offline.
          </p>
        </div>
      </div>

      <div className="min-w-0">
        <div className="glass relative grid min-h-[380px] place-items-center overflow-hidden p-3 !rounded-2xl border-white/10">
          {busy && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-black/75 backdrop-blur-sm text-center p-6">
              <div>
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-ember border-t-transparent mb-3" />
                <p className="text-sm font-medium text-stone-200">Processing with AI…</p>
                <p className="text-xs text-haze mt-1">Analyzing details and adjusting parameters</p>
              </div>
            </div>
          )}

          {out ? (
            <div className="w-full">
              <div className="mb-2 text-xs text-haze flex items-center justify-between px-1">
                <span>Drag the slider to compare before and after</span>
                {isFallback && <span className="text-amber-400">Smart Local Filter</span>}
              </div>
              <Compare before={src} after={out} />
            </div>
          ) : src ? (
            <div className="text-center p-2">
              <img
                src={src}
                alt="Selected"
                className="max-h-[500px] max-w-full rounded-2xl object-contain mx-auto shadow-2xl border border-white/10"
              />
              <p className="text-xs text-haze mt-3">Ready! Click "Enhance photo" to process.</p>
            </div>
          ) : (
            <div className="text-center p-12 text-haze">
              <span className="text-4xl block mb-2 opacity-50">🪄</span>
              <p className="text-sm">Select a photo on the left to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default AiEnhance;
