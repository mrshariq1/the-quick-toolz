import { Router, type Request, type Response } from "express";
import { hasGeminiKey, generateGeminiText, enhanceGeminiImage } from "../services/gemini";
import { hasCloudflareCredentials, generateCloudflareText, generateCloudflareImage } from "../services/cloudflare";

const router = Router();

const PROMPTS: Record<string, string> = {
  summarize: "Summarize the following text concisely in a few clear, easy-to-read sentences:",
  paraphrase: "Rewrite the following text with fresh words and natural phrasing while preserving the original meaning and tone. Return only the rewritten text without conversational filler:",
  grammar: "Correct all spelling, grammar, punctuation, and typographical mistakes in the following text. Return only the cleaned text:",
};

// Unified Text AI endpoint
router.post("/ai", async (req: Request, res: Response) => {
  const { task, text = "" } = req.body || {};
  const cleanText = String(text).trim();

  if (!PROMPTS[task]) {
    return res.status(400).json({ error: "Invalid AI task specified." });
  }
  if (cleanText.length < 10 || cleanText.length > 2500) {
    return res.status(400).json({ error: "Please provide text between 10 and 2,500 characters." });
  }

  const prompt = `${PROMPTS[task]}\n\n${cleanText}`;

  // 1. Try Gemini API first if configured
  if (hasGeminiKey()) {
    try {
      const output = await generateGeminiText(prompt);
      if (output) {
        return res.json({ text: output, provider: "gemini" });
      }
    } catch (e: any) {
      console.warn("[Gemini API Warning]:", e?.message || e);
    }
  }

  // 2. Try Cloudflare Workers AI if configured
  if (hasCloudflareCredentials()) {
    try {
      const output = await generateCloudflareText(prompt);
      if (output) {
        return res.json({ text: output, provider: "cloudflare" });
      }
    } catch (e: any) {
      console.warn("[Cloudflare AI Warning]:", e?.message || e);
    }
  }

  // 3. Fallback to free public endpoint
  try {
    const r = await fetch(
      `https://text.pollinations.ai/${encodeURIComponent(prompt)}`,
      { signal: AbortSignal.timeout(20000) }
    );
    if (r.ok) {
      const resultText = (await r.text()).trim();
      if (resultText) return res.json({ text: resultText, provider: "fallback" });
    }
  } catch {
    // Both failed
  }

  res.status(502).json({ error: "The AI text engine is busy. Please try again in a few moments." });
});

// Translation endpoint with Gemini & MyMemory fallback
router.get("/translate", async (req: Request, res: Response) => {
  const text = String(req.query.text || "").trim();
  const from = String(req.query.from || "en");
  const to = String(req.query.to || "es");

  if (!text || text.length > 600) {
    return res.status(400).json({ error: "Enter text up to 600 characters." });
  }

  if (hasGeminiKey()) {
    try {
      const prompt = `Translate the following text from ${from} to ${to}. Provide ONLY the direct translation without explanations or quotes:\n\n${text}`;
      const translated = await generateGeminiText(prompt);
      if (translated) {
        return res.json({ text: translated });
      }
    } catch {
      // Fall through
    }
  }

  try {
    const r = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`,
      { signal: AbortSignal.timeout(8000) }
    );
    const d = await r.json();
    const t = d.responseData?.translatedText;
    if (t) return res.json({ text: t });
  } catch {
    // Error
  }

  res.status(502).json({ error: "Translation service is currently busy. Please try again." });
});

// Dedicated Black Forest Labs FLUX Image Generation via Cloudflare Workers AI
const handleFluxImage = async (req: Request, res: Response) => {
  const prompt = String(req.body?.prompt || "").trim();
  const requestedModel = String(req.body?.model || "@cf/black-forest-labs/flux-1-schnell").trim();

  if (prompt.length < 2 || prompt.length > 1000) {
    return res.status(400).json({ error: "Please describe the image in 2 to 1,000 characters." });
  }

  try {
    const image = await generateCloudflareImage(prompt, requestedModel);
    if (image) {
      return res.json({
        image,
        provider: "cloudflare",
        model: "Black Forest Labs FLUX",
        success: true,
      });
    }
    throw new Error("No image data returned from FLUX.");
  } catch (err: any) {
    console.error("[FLUX Image Generation Error]:", err?.message || err);
    return res.status(502).json({
      error: `FLUX image synthesis failed: ${err?.message || "Please try a different prompt or wait a few seconds."}`,
    });
  }
};

router.post("/ai/image", handleFluxImage);
router.post("/gemini/image", handleFluxImage);
router.post("/generate-image", handleFluxImage);

// Photo Enhancement endpoint
const ENHANCE_PROMPTS: Record<string, string> = {
  enhance: "Enhance this photo: improve sharpness, fine detail, lighting and color balance, and reduce noise. Keep the subject, people, composition and framing exactly the same. Return only the improved image.",
  restore: "Restore this old photo: repair scratches, fading and blur, and recover natural color and contrast. Keep the subject, people, composition and framing exactly the same. Return only the improved image.",
  lighting: "Fix the lighting in this photo: balance shadows and highlights and correct exposure naturally. Keep the subject, people, composition and framing exactly the same. Return only the improved image.",
  detail: "Bring out more texture and fine detail in this photo without making it look artificial. Keep the subject, people, composition and framing exactly the same. Return only the improved image.",
  background: "Place the main subject of this photo on a clean, plain background with soft natural edges. Keep the subject exactly the same. Return only the image.",
};

router.post("/gemini/enhance", async (req: Request, res: Response) => {
  const { image = "", preset = "enhance" } = req.body || {};
  if (!image || typeof image !== "string") {
    return res.status(400).json({ error: "Please provide an image." });
  }

  const promptText = ENHANCE_PROMPTS[preset] || ENHANCE_PROMPTS.enhance;
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);

  if (hasGeminiKey() && match) {
    try {
      const enhancedDataUrl = await enhanceGeminiImage(match[2], match[1], promptText);
      if (enhancedDataUrl) {
        return res.json({ image: enhancedDataUrl, provider: "gemini" });
      }
    } catch (e: any) {
      console.warn("Gemini photo enhance notice:", e?.message);
    }
  }

  return res.json({
    image,
    fallback: true,
    notice: "Smart client-side enhancer will apply color, tone, and contrast adjustments.",
  });
});

// Status check endpoint
router.get("/gemini/status", (_req: Request, res: Response) => {
  res.json({
    gemini: hasGeminiKey(),
    cloudflare: hasCloudflareCredentials(),
  });
});

export default router;
