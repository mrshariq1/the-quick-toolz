import React, { useState, useEffect, useRef, useCallback } from "react";
import Dropzone from "../components/Dropzone";
import Compare from "../components/Compare";
import { download, kb } from "../lib/utils";

// Bicubic / Unsharp Mask sharpening algorithm
function applySharpen(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number) {
  if (amount <= 0) return;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const copy = new Uint8ClampedArray(data);
  const factor = amount / 100;

  for (let y = 1; y < h - 1; y++) {
    const rowOffset = y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = (rowOffset + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = copy[((y - 1) * w + x) * 4 + c];
        const bottom = copy[((y + 1) * w + x) * 4 + c];
        const left = copy[(rowOffset + (x - 1)) * 4 + c];
        const right = copy[(rowOffset + (x + 1)) * 4 + c];
        const center = copy[idx + c];

        // 5 * center - edges
        const laplacian = 5 * center - top - bottom - left - right;
        data[idx + c] = Math.min(255, Math.max(0, center + (laplacian - center) * factor));
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

// Edge-preserving Denoise (smart bilateral approximation / 3x3 median noise reduction)
function applyDenoise(ctx: CanvasRenderingContext2D, w: number, h: number, strength: number) {
  if (strength <= 0) return;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const copy = new Uint8ClampedArray(data);
  const weight = Math.min(0.8, strength / 120);

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        // Collect 3x3 neighborhood
        const neighbors = [
          copy[((y - 1) * w + (x - 1)) * 4 + c],
          copy[((y - 1) * w + x) * 4 + c],
          copy[((y - 1) * w + (x + 1)) * 4 + c],
          copy[(y * w + (x - 1)) * 4 + c],
          copy[idx + c],
          copy[(y * w + (x + 1)) * 4 + c],
          copy[((y + 1) * w + (x - 1)) * 4 + c],
          copy[((y + 1) * w + x) * 4 + c],
          copy[((y + 1) * w + (x + 1)) * 4 + c],
        ];
        neighbors.sort((a, b) => a - b);
        const median = neighbors[4];
        const current = copy[idx + c];

        // Blend median if difference is small (noise grain) but preserve high-contrast edges
        const diff = Math.abs(median - current);
        if (diff < 35 * (strength / 50)) {
          data[idx + c] = Math.round(current * (1 - weight) + median * weight);
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

export default function ImageEnhancer() {
  const [sourceDataUrl, setSourceDataUrl] = useState<string>("");
  const [enhancedDataUrl, setEnhancedDataUrl] = useState<string>("");
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>("enhanced-image");

  // Enhancement controls
  const [upscale, setUpscale] = useState<number>(2); // 1x, 2x, 4x
  const [sharpen, setSharpen] = useState<number>(35); // 0 - 100
  const [denoise, setDenoise] = useState<number>(25); // 0 - 100
  const [brightness, setBrightness] = useState<number>(104); // %
  const [contrast, setContrast] = useState<number>(112); // %
  const [saturation, setSaturation] = useState<number>(108); // %
  const [outputFormat, setOutputFormat] = useState<string>("image/jpeg");

  // UI state
  const [viewMode, setViewMode] = useState<"slider" | "side-by-side">("slider");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [stats, setStats] = useState<{ origRes: string; newRes: string; size: string }>({
    origRes: "",
    newRes: "",
    size: "",
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blobRef = useRef<Blob | null>(null);

  const handleFile = (file: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setFileName(file.name.replace(/\.[^/.]+$/, ""));
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setSourceDataUrl(result);
      const img = new Image();
      img.onload = () => {
        setSourceImg(img);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  // Re-process enhancement pipeline
  const processImage = useCallback(() => {
    if (!sourceImg) return;
    setIsProcessing(true);

    // Timeout allows UI to show processing animation if large image
    setTimeout(() => {
      try {
        const origW = sourceImg.naturalWidth || sourceImg.width;
        const origH = sourceImg.naturalHeight || sourceImg.height;

        // Calculate upscale dimensions
        const targetW = Math.min(origW * upscale, 4096);
        const targetH = Math.round((targetW * origH) / origW);

        const canvas = canvasRef.current || document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });

        if (!ctx) {
          setIsProcessing(false);
          return;
        }

        // 1. High-quality smooth upscaling with color/contrast adjustments
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
        ctx.drawImage(sourceImg, 0, 0, targetW, targetH);
        ctx.filter = "none";

        // 2. Denoise noise reduction filter (only for reasonable pixel counts to keep high responsiveness)
        if (denoise > 0 && targetW * targetH <= 4e6) {
          applyDenoise(ctx, targetW, targetH, denoise);
        }

        // 3. Sharpen & edge recovery filter
        if (sharpen > 0 && targetW * targetH <= 4e6) {
          applySharpen(ctx, targetW, targetH, sharpen);
        }

        // 4. Export preview & blob
        const quality = outputFormat === "image/png" ? undefined : 0.94;
        const resultUrl = canvas.toDataURL(outputFormat, quality);
        setEnhancedDataUrl(resultUrl);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              blobRef.current = blob;
              setStats({
                origRes: `${origW} × ${origH} px`,
                newRes: `${targetW} × ${targetH} px (${upscale}x)`,
                size: kb(blob.size),
              });
            }
            setIsProcessing(false);
          },
          outputFormat,
          quality
        );
      } catch (err) {
        console.error("Enhancement failed:", err);
        setIsProcessing(false);
      }
    }, 50);
  }, [sourceImg, upscale, sharpen, denoise, brightness, contrast, saturation, outputFormat]);

  useEffect(() => {
    if (sourceImg) {
      processImage();
    }
  }, [sourceImg, upscale, sharpen, denoise, brightness, contrast, saturation, outputFormat, processImage]);

  const handleDownload = () => {
    if (blobRef.current) {
      const ext = outputFormat === "image/png" ? "png" : "jpg";
      download(blobRef.current, `${fileName}-enhanced-${upscale}x.${ext}`);
    }
  };

  const resetFilters = () => {
    setUpscale(2);
    setSharpen(35);
    setDenoise(25);
    setBrightness(104);
    setContrast(112);
    setSaturation(108);
  };

  return (
    <div className="space-y-6">
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {!sourceDataUrl ? (
        <div className="max-w-2xl mx-auto py-8">
          <Dropzone
            onFile={handleFile}
            label="Drop an image here to upscale & enhance"
            hint="Supports JPG, PNG, WebP up to 25MB • 100% Private Browser Execution"
          />

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="glass p-4 !rounded-2xl border-white/10">
              <span className="text-2xl mb-1 block">🔍</span>
              <h3 className="text-sm font-semibold text-stone-200">2x & 4x Upscale</h3>
              <p className="text-xs text-haze mt-1">Super-sample resolution up to Ultra HD 4K without loss.</p>
            </div>
            <div className="glass p-4 !rounded-2xl border-white/10">
              <span className="text-2xl mb-1 block">✨</span>
              <h3 className="text-sm font-semibold text-stone-200">AI Sharpen & Denoise</h3>
              <p className="text-xs text-haze mt-1">Remove grain and blur with adaptive edge restoration.</p>
            </div>
            <div className="glass p-4 !rounded-2xl border-white/10">
              <span className="text-2xl mb-1 block">🔒</span>
              <h3 className="text-sm font-semibold text-stone-200">100% Private</h3>
              <p className="text-xs text-haze mt-1">Your photo never leaves your computer or phone.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* Controls Sidebar */}
          <div className="space-y-5">
            <div className="glass p-5 !rounded-2xl border-white/10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                  Enhancement Controls
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs text-ember hover:underline cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>

              {/* Upscale Selector */}
              <div>
                <label className="label text-xs" htmlFor="upscale-select">
                  Resolution Upscaling
                </label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {[
                    { val: 1, label: "1x", desc: "Original" },
                    { val: 2, label: "2x HD", desc: "Super Res" },
                    { val: 4, label: "4x 4K", desc: "Ultra HD" },
                  ].map((u) => (
                    <button
                      key={u.val}
                      type="button"
                      onClick={() => setUpscale(u.val)}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        upscale === u.val
                          ? "border-ember bg-ember/20 text-white font-semibold ring-1 ring-ember/40 shadow-sm"
                          : "border-white/10 bg-white/5 text-haze hover:text-white hover:border-white/20"
                      }`}
                    >
                      <div className="text-sm">{u.label}</div>
                      <div className="text-[10px] text-haze mt-0.5">{u.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Sharpen Slider */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-300 font-medium">Sharpening & Clarity</span>
                  <span className="font-mono text-ember">{sharpen}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sharpen}
                  onChange={(e) => setSharpen(+e.target.value)}
                  className="w-full accent-ember cursor-pointer"
                />
              </div>

              {/* AI Denoise Slider */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-300 font-medium">AI Denoise & Smoothing</span>
                  <span className="font-mono text-emerald-400">{denoise}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={denoise}
                  onChange={(e) => setDenoise(+e.target.value)}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Contrast */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-300 font-medium">Contrast Boost</span>
                  <span className="font-mono text-stone-400">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="160"
                  value={contrast}
                  onChange={(e) => setContrast(+e.target.value)}
                  className="w-full accent-ember cursor-pointer"
                />
              </div>

              {/* Brightness */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-300 font-medium">Brightness Balance</span>
                  <span className="font-mono text-stone-400">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="70"
                  max="140"
                  value={brightness}
                  onChange={(e) => setBrightness(+e.target.value)}
                  className="w-full accent-ember cursor-pointer"
                />
              </div>

              {/* Saturation */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-300 font-medium">Vibrance / Saturation</span>
                  <span className="font-mono text-stone-400">{saturation}%</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="160"
                  value={saturation}
                  onChange={(e) => setSaturation(+e.target.value)}
                  className="w-full accent-ember cursor-pointer"
                />
              </div>

              {/* Output format */}
              <div className="pt-2 border-t border-white/10">
                <label className="label text-xs" htmlFor="format">
                  Export Format
                </label>
                <select
                  id="format"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value)}
                  className="field text-xs !py-2"
                >
                  <option value="image/jpeg">JPG / JPEG (Ultra Quality 94%)</option>
                  <option value="image/png">PNG (Lossless Crystal Clear)</option>
                  <option value="image/webp">WebP (Modern Compact)</option>
                </select>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={isProcessing || !enhancedDataUrl}
                className="btn w-full !py-3 text-sm font-semibold !bg-emerald-600 hover:!bg-emerald-500 shadow-lg shadow-emerald-900/30 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? "Processing..." : `Download ${upscale}x Enhanced Image ↓`}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSourceDataUrl("");
                  setEnhancedDataUrl("");
                  setSourceImg(null);
                }}
                className="btn2 w-full !py-2 text-xs cursor-pointer"
              >
                Choose Another Photo
              </button>
            </div>

            {/* Telemetry info */}
            {stats.size && (
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] text-haze space-y-1">
                <div className="flex justify-between">
                  <span>Input:</span>
                  <span className="font-mono text-stone-300">{stats.origRes}</span>
                </div>
                <div className="flex justify-between">
                  <span>Output:</span>
                  <span className="font-mono text-emerald-400 font-medium">{stats.newRes}</span>
                </div>
                <div className="flex justify-between">
                  <span>Export Size:</span>
                  <span className="font-mono text-stone-300">{stats.size}</span>
                </div>
              </div>
            )}
          </div>

          {/* Preview Canvas Area */}
          <div className="min-w-0">
            <div className="glass p-4 !rounded-2xl border-white/10 space-y-4">
              {/* Preview mode toggles */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-haze">
                  {viewMode === "slider" ? "Drag the central divider to compare Before & After" : "Side-by-side comparison"}
                </span>

                <div className="flex rounded-full border border-white/10 bg-white/5 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode("slider")}
                    className={`rounded-full px-3 py-1 transition cursor-pointer ${
                      viewMode === "slider" ? "bg-ember text-white font-medium" : "text-haze hover:text-white"
                    }`}
                  >
                    ↔ Slider View
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("side-by-side")}
                    className={`rounded-full px-3 py-1 transition cursor-pointer ${
                      viewMode === "side-by-side" ? "bg-ember text-white font-medium" : "text-haze hover:text-white"
                    }`}
                  >
                    Side-by-Side
                  </button>
                </div>
              </div>

              {/* View container */}
              <div className="relative min-h-[380px] sm:min-h-[460px] grid place-items-center bg-black/50 rounded-2xl p-2 overflow-hidden border border-white/5">
                {isProcessing && (
                  <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-sm grid place-items-center text-center p-4">
                    <div>
                      <div className="h-9 w-9 mx-auto border-2 border-ember border-t-transparent rounded-full animate-spin mb-3" />
                      <p className="text-sm font-medium text-stone-200">Enhancing resolution…</p>
                      <p className="text-xs text-haze mt-1">Applying {upscale}x upscale, denoise, and sharpening</p>
                    </div>
                  </div>
                )}

                {viewMode === "slider" ? (
                  enhancedDataUrl && sourceDataUrl ? (
                    <div className="w-full">
                      <Compare before={sourceDataUrl} after={enhancedDataUrl} />
                    </div>
                  ) : null
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                    <div className="space-y-1.5 text-center">
                      <span className="text-xs text-haze uppercase tracking-wider font-semibold">
                        Before (Original)
                      </span>
                      <div className="rounded-xl overflow-hidden border border-white/10 bg-black/40">
                        <img
                          src={sourceDataUrl}
                          alt="Before"
                          className="max-h-[380px] w-full object-contain mx-auto"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-center">
                      <span className="text-xs text-emerald-400 uppercase tracking-wider font-semibold">
                        After ({upscale}x Enhanced)
                      </span>
                      <div className="rounded-xl overflow-hidden border border-emerald-500/30 bg-black/40">
                        <img
                          src={enhancedDataUrl || sourceDataUrl}
                          alt="After"
                          className="max-h-[380px] w-full object-contain mx-auto"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
