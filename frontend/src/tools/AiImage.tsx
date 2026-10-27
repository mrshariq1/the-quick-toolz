import React, { useEffect, useState } from "react";
import { post } from "../lib/api";
import { ErrorText } from "../components/ui";
import { getAiImageHistory, saveAiImage, GeneratedImageItem } from "../lib/storage";
import AdsterraBanner from "../components/AdsterraBanner";
import AdsterraDirectLink from "../components/AdsterraDirectLink";
import AdsterraNativeBanner from "../components/AdsterraNativeBanner";

const STYLES = [
  { id: "natural", name: "Photorealistic", suffix: ", 8k photorealistic, high resolution, hyper-detailed, soft cinematic lighting" },
  { id: "cyberpunk", name: "Cyberpunk Neon", suffix: ", cyberpunk aesthetic, neon lights, night rain reflections, blade runner style" },
  { id: "anime", name: "Anime & Manga", suffix: ", studio ghibli anime style, vibrant cel shaded, digital illustration, makoto shinkai aesthetic" },
  { id: "3d", name: "3D Octane Render", suffix: ", 3d octane render, blender 3d, ray tracing, subsurface scattering, clay texture" },
  { id: "oil", name: "Oil Painting", suffix: ", classical oil painting, textured canvas strokes, rich impasto, Rembrandt lighting" },
  { id: "watercolor", name: "Watercolor Art", suffix: ", delicate watercolor wash, wet-on-wet paint drips, fine ink outlines, soft pastel palette" },
  { id: "vintage", name: "Vintage 35mm Film", suffix: ", 35mm film photograph, kodak portra 400, grainy film texture, 1970s retro tone" },
  { id: "pixel", name: "16-Bit Pixel Art", suffix: ", 16-bit retro pixel art, isometric video game asset, crisp pixel edges" },
];

const ASPECT_RATIOS = [
  { id: "1:1", label: "1:1 Square", width: 1024, height: 1024 },
  { id: "16:9", label: "16:9 Landscape", width: 1280, height: 720 },
  { id: "9:16", label: "9:16 Portrait", width: 720, height: 1280 },
  { id: "4:3", label: "4:3 Classic", width: 1024, height: 768 },
];

export function AiImage() {
  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0].id);
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0].id);
  const [url, setUrl] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [err, setErr] = useState("");
  const [history, setHistory] = useState<GeneratedImageItem[]>([]);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    setHistory(getAiImageHistory());
  }, []);

  const selectedStyleObj = STYLES.find((s) => s.id === selectedStyle) || STYLES[0];
  const selectedAspectObj = ASPECT_RATIOS.find((a) => a.id === aspectRatio) || ASPECT_RATIOS[0];

  async function run(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (prompt.trim().length < 2) return;
    setErr("");
    setState("loading");

    try {
      const fullPrompt = `${prompt.trim()}${selectedStyleObj.suffix}`;
      
      // FIXED: Added /api/ before generate-image to match backend route
      const data = await post("/api/generate-image", {
        prompt: fullPrompt,
        model: "@cf/black-forest-labs/flux-1-schnell",
      });

      const generatedUrl = data?.image;
      if (!generatedUrl) {
        throw new Error(data?.error || "No image returned by FLUX.");
      }

      setUrl(generatedUrl);
      setState("ready");
      const updated = saveAiImage({
        url: generatedUrl,
        prompt: prompt.trim(),
        style: selectedStyleObj.name,
        aspectRatio: selectedAspectObj.label,
      });
      setHistory(updated);
    } catch (x: any) {
      setErr(x.message || "Failed to generate image with FLUX. Please try again.");
      setState("error");
    }
  }

  const handleEnhancePrompt = () => {
    if (!prompt.trim()) return;
    const enhancements = [
      "highly detailed masterpiece, dramatic cinematic lighting, volumetric atmosphere, 8k resolution",
      "award winning photograph, sharp focus, beautiful depth of field, octane render 8k",
      "intricate details, trending on artstation, masterpiece, elegant composition",
    ];
    const picked = enhancements[Math.floor(Math.random() * enhancements.length)];
    setPrompt((prev) => `${prev.trim()}, ${picked}`);
  };

  const samplePrompts = [
    "A cozy floating wooden cabin in the clouds during golden hour sunrise",
    "Futuristic sports car speeding across a neon glass highway in the rain",
    "An ancient enchanted library with glowing magical books floating mid-air",
    "A cute red panda wearing aviator goggles and a tiny leather jacket",
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Controls Column */}
        <form onSubmit={run} className="space-y-4">
          <div className="flex items-center gap-2 text-[11px] text-amber-400 font-medium bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full w-fit">
            <span>⚡</span>
            <span>Engine: Black Forest Labs FLUX (Cloudflare Workers AI)</span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="label mb-0" htmlFor="p">
                Text Prompt Description
              </label>
              <button
                type="button"
                onClick={handleEnhancePrompt}
                disabled={!prompt.trim()}
                className="text-xs text-ember hover:underline font-medium disabled:opacity-40 cursor-pointer"
              >
                ✨ Magic Enhance
              </button>
            </div>
            <textarea
              id="p"
              className="field h-32 text-sm leading-relaxed"
              placeholder="Describe what you want to see in detail..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          {/* Quick Inspirations */}
          <div>
            <span className="text-xs text-haze block mb-1.5">Click for prompt inspiration:</span>
            <div className="space-y-1">
              {samplePrompts.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(s)}
                  className="w-full text-left text-[11px] bg-white/5 hover:bg-white/10 text-stone-300 rounded-lg p-2 border border-white/5 line-clamp-1 transition"
                >
                  💡 {s}
                </button>
              ))}
            </div>
          </div>

          {/* Style Selector Chips */}
          <div>
            <label className="label">Artistic Style Preset</label>
            <div className="grid grid-cols-2 gap-1.5">
              {STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStyle(st.id)}
                  className={`rounded-xl border p-2 text-xs text-left transition cursor-pointer ${
                    selectedStyle === st.id
                      ? "border-ember bg-ember/15 text-white font-medium shadow-sm"
                      : "border-white/10 bg-white/5 text-haze hover:text-white hover:border-white/25"
                  }`}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio */}
          <div>
            <label className="label">Aspect Ratio</label>
            <div className="grid grid-cols-2 gap-2">
              {ASPECT_RATIOS.map((ar) => (
                <button
                  key={ar.id}
                  type="button"
                  onClick={() => setAspectRatio(ar.id)}
                  className={`rounded-xl border p-2 text-xs text-center transition cursor-pointer ${
                    aspectRatio === ar.id
                      ? "border-ember bg-ember/15 text-white font-medium"
                      : "border-white/10 bg-white/5 text-haze hover:text-white"
                  }`}
                >
                  {ar.label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn w-full text-sm font-semibold !py-3.5 shadow-lg shadow-ember/20"
            disabled={state === "loading" || prompt.trim().length < 2}
          >
            {state === "loading" ? "Synthesizing AI Artwork…" : "Generate Artwork"}
          </button>

          <ErrorText>{err}</ErrorText>

          {/* Adsterra Banner 300x250 */}
          <div className="pt-2">
            <AdsterraBanner />
          </div>

          {/* Adsterra Direct Link CTA */}
          <div className="pt-1">
            <AdsterraDirectLink label="✨ Explore Sponsored Partner Tools & Perks" className="w-full" />
          </div>
        </form>

        {/* Artwork Canvas & Preview Area */}
        <div className="flex flex-col space-y-4">
          <div className="glass flex min-h-[340px] sm:min-h-[460px] items-center justify-center p-3 sm:p-5 overflow-hidden border-white/15 relative">
            {state === "loading" ? (
              <div className="text-center p-6 space-y-3">
                <div className="animate-spin text-5xl inline-block">⚡</div>
                <p className="text-base font-medium text-stone-100">Synthesizing with Black Forest Labs FLUX...</p>
                <p className="text-xs text-haze max-w-sm mx-auto">
                  Generating 12B rectified flow transformer artwork via Cloudflare Workers AI with the <strong>{selectedStyleObj.name}</strong> preset.
                </p>
              </div>
            ) : url ? (
              <div className="max-h-[520px] max-w-full overflow-hidden flex flex-col items-center justify-center">
                <img
                  src={url}
                  alt={prompt}
                  className="max-h-[460px] max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
                />
              </div>
            ) : (
              <div className="text-center p-6 text-haze">
                <div className="text-5xl mb-3">🎨</div>
                <p className="font-medium text-stone-200">Your AI Artwork Will Render Here</p>
                <p className="text-xs text-haze mt-1 max-w-xs mx-auto">
                  Select a style, type your vision, and click Generate Artwork.
                </p>
              </div>
            )}
          </div>

          {/* Action buttons under active generated image */}
          {url && (
            <div className="flex flex-wrap gap-2.5">
              <a
                className="btn2 flex-1 text-center text-xs sm:text-sm !py-2.5"
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                Open Full Size ↗
              </a>
              <a
                className="btn flex-1 text-center text-xs sm:text-sm !py-2.5"
                href={url}
                download={`ai-art-${Date.now()}.jpg`}
                target="_blank"
                rel="noreferrer"
              >
                Download Artwork
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(prompt);
                    setCopiedPrompt(true);
                    setTimeout(() => setCopiedPrompt(false), 2000);
                  } catch {
                    /* ignore */
                  }
                }}
                className="btn2 text-xs sm:text-sm !py-2.5 px-4"
              >
                {copiedPrompt ? "✓ Copied" : "Copy Prompt"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Generation History Gallery */}
      {history.length > 0 && (
        <div className="border-t border-white/10 pt-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-medium text-stone-100">Recent AI Creations ({history.length})</h3>
              <p className="text-xs text-haze">Stored privately in your browser session.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("tqt_ai_image_history");
                setHistory([]);
              }}
              className="text-xs text-haze hover:text-red-400 transition"
            >
              Clear History
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {history.map((item) => (
              <div
                key={item.id}
                className="glass group overflow-hidden !rounded-xl border border-white/10 hover:border-ember/50 transition cursor-pointer relative"
                onClick={() => {
                  setUrl(item.url);
                  setPrompt(item.prompt);
                }}
              >
                <img
                  src={item.url}
                  alt={item.prompt}
                  className="aspect-square w-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="p-2 bg-black/80 text-[10px] space-y-0.5">
                  <div className="truncate text-stone-200 font-medium">{item.prompt}</div>
                  <div className="flex justify-between text-haze text-[9px]">
                    <span>{item.style}</span>
                    <span>{item.createdAt}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Adsterra Native Recommendations Banner */}
      <div className="mt-8 border-t border-white/10 pt-4">
        <AdsterraNativeBanner />
      </div>
    </div>
  );
}
