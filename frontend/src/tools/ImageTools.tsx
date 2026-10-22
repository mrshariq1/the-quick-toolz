import React, { useEffect, useRef, useState } from "react";
import { Range } from "../components/ui";
import { download, kb } from "../lib/utils";

function sharpen(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const src = new Uint8ClampedArray(d);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      for (let k = 0; k < 3; k++) {
        const p = (y * w + x) * 4 + k;
        const v = 5 * src[p] - src[p - 4] - src[p + 4] - src[p - w * 4] - src[p + w * 4];
        d[p] = src[p] + (v - src[p]) * amount;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

interface ImageToolProps {
  mode: "enhance" | "compress" | "resize" | "convert";
}

function ImageTool({ mode }: ImageToolProps) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [o, setO] = useState({
    b: 100,
    c: 100,
    s: 100,
    sharp: 40,
    scale: 2,
    q: 80,
    w: 0,
    h: 0,
    fmt: "image/jpeg",
  });
  const [info, setInfo] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blobRef = useRef<Blob | null>(null);
  const baseNameRef = useRef("image");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const set = (k: string, v: number | string) => setO((p) => ({ ...p, [k]: v }));

  function load(file?: File | null) {
    if (!file) return;
    baseNameRef.current = file.name.replace(/\.[^.]+$/, "");
    const i = new Image();
    i.onload = () => {
      setImg(i);
      setO((p) => ({ ...p, w: i.width, h: i.height }));
    };
    i.src = URL.createObjectURL(file);
  }

  const type = mode === "resize" || mode === "convert" ? o.fmt : "image/jpeg";
  const ext = type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";

  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const c = canvasRef.current;
    let w = o.w;
    let h = o.h;
    if (mode === "enhance") {
      w = Math.min(img.width * o.scale, 4096);
      h = Math.round((w * img.height) / img.width);
    }
    if (mode === "compress" || mode === "convert") {
      w = img.width;
      h = img.height;
    }
    if (w <= 0 || h <= 0) return;

    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    ctx.filter = mode === "enhance" ? `brightness(${o.b}%) contrast(${o.c}%) saturate(${o.s}%)` : "none";
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    ctx.filter = "none";

    if (mode === "enhance" && o.sharp > 0 && w * h < 9e6) {
      sharpen(ctx, w, h, o.sharp / 100);
    }

    c.toBlob(
      (b) => {
        if (!b) return;
        blobRef.current = b;
        setInfo(`${w} × ${h} px • ${kb(b.size)}`);
      },
      type,
      mode === "enhance" ? 0.92 : o.q / 100
    );
  }, [img, o, mode, type]);

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="file">Choose an image</label>
          <input
            id="file"
            ref={fileInputRef}
            className="field file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ember file:text-white hover:file:opacity-90 cursor-pointer"
            type="file"
            accept="image/*"
            onChange={(e) => load(e.target.files?.[0])}
          />
        </div>

        {mode === "enhance" && (
          <div className="space-y-3 pt-2">
            <Range label="Brightness" value={o.b} min={50} max={150} unit="%" onChange={(v) => set("b", v)} />
            <Range label="Contrast" value={o.c} min={50} max={150} unit="%" onChange={(v) => set("c", v)} />
            <Range label="Saturation" value={o.s} min={0} max={200} unit="%" onChange={(v) => set("s", v)} />
            <Range label="Sharpen" value={o.sharp} min={0} max={100} unit="%" onChange={(v) => set("sharp", v)} />
            <div>
              <label className="label" htmlFor="scale">Upscale Resolution</label>
              <select id="scale" className="field" value={o.scale} onChange={(e) => set("scale", +e.target.value)}>
                <option value={1}>Original size (1×)</option>
                <option value={2}>Double size (2×)</option>
                <option value={3}>Triple size (3×)</option>
              </select>
            </div>
          </div>
        )}

        {(mode === "compress" || mode === "convert") && (
          <Range label="Image Quality" value={o.q} min={10} max={100} unit="%" onChange={(v) => set("q", v)} />
        )}

        {mode === "convert" && (
          <div>
            <label className="label" htmlFor="fmt">Convert to format</label>
            <select id="fmt" className="field" value={o.fmt} onChange={(e) => set("fmt", e.target.value)}>
              <option value="image/jpeg">JPG / JPEG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
        )}

        {mode === "resize" && img && (
          <div className="space-y-3">
            <div>
              <label className="label" htmlFor="w">Width (px)</label>
              <input
                id="w"
                className="field"
                type="number"
                min="1"
                value={o.w}
                onChange={(e) => {
                  const w = +e.target.value || 1;
                  setO((p) => ({ ...p, w, h: Math.round((w * img.height) / img.width) }));
                }}
              />
            </div>
            <div>
              <label className="label" htmlFor="h">Height (px)</label>
              <input
                id="h"
                className="field"
                type="number"
                min="1"
                value={o.h}
                onChange={(e) => {
                  const h = +e.target.value || 1;
                  setO((p) => ({ ...p, h, w: Math.round((h * img.width) / img.height) }));
                }}
              />
            </div>
            <div>
              <label className="label" htmlFor="fmt">Format</label>
              <select id="fmt" className="field" value={o.fmt} onChange={(e) => set("fmt", e.target.value)}>
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>
        )}

        {img && (
          <div className="pt-2">
            <button
              className="btn w-full"
              onClick={() => {
                if (blobRef.current) download(blobRef.current, `${baseNameRef.current}-${mode}.${ext}`);
              }}
            >
              Download {mode.toUpperCase()} image
            </button>
            {info && <p className="mt-2 text-center text-xs text-haze">{info}</p>}
          </div>
        )}
      </div>

      <div className="glass flex min-h-[260px] sm:min-h-[380px] items-center justify-center p-3 sm:p-5 overflow-hidden">
        {img ? (
          <div className="max-h-[500px] max-w-full overflow-auto flex items-center justify-center">
            <canvas ref={canvasRef} className="max-h-[460px] max-w-full rounded-2xl object-contain shadow-2xl border border-white/10" />
          </div>
        ) : (
          <div className="text-center p-6 text-haze">
            <div className="text-4xl mb-3">🖼️</div>
            <p className="font-medium text-stone-200">Pick an image to start</p>
            <p className="text-xs text-haze mt-1">Processed securely in your browser — your files never leave your device.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export const Enhance = () => <ImageTool mode="enhance" />;
export const Compress = () => <ImageTool mode="compress" />;
export const Resize = () => <ImageTool mode="resize" />;
export const Convert = () => <ImageTool mode="convert" />;
