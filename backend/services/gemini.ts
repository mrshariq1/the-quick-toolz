import { GoogleGenAI } from "@google/genai";

// Strictly server-side: Keep API keys secret, never exposed to client
const geminiApiKey = process.env.GEMINI_API_KEY;

let ai: GoogleGenAI | null = null;
if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export const hasGeminiKey = (): boolean => Boolean(process.env.GEMINI_API_KEY);

export async function generateGeminiText(prompt: string, model: string = "gemini-3.8-flash"): Promise<string> {
  if (!ai || !process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });
  return response.text?.trim() || "";
}

export async function generateGeminiImage(prompt: string): Promise<string> {
  if (!ai || !process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }
  const response = await (ai.models as any).generateImages({
    model: "imagen-3.0-generate-002",
    prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: "image/jpeg",
      aspectRatio: "1:1",
    },
  });
  const b64 = response?.generatedImages?.[0]?.image?.imageBytes;
  if (!b64) throw new Error("No image data returned from Imagen.");
  return `data:image/jpeg;base64,${b64}`;
}

export async function enhanceGeminiImage(
  base64Data: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  if (!ai || !process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }
  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
  });

  const candidateParts = response?.candidates?.[0]?.content?.parts || [];
  const imagePart = candidateParts.find((p: any) => p.inlineData || (p as any).inline_data);
  if (imagePart) {
    const d = (imagePart as any).inlineData || (imagePart as any).inline_data;
    return `data:${d.mimeType || d.mime_type || "image/png"};base64,${d.data}`;
  }
  throw new Error("No enhanced image data returned from model.");
}
