// Cloudflare Workers AI Integration
// Powered by Black Forest Labs FLUX models on Cloudflare Workers AI

const DEFAULT_ACCOUNT_ID = "d2265a021e6cb2137c334222fd7a40fa";
const DEFAULT_API_TOKEN = "cfut_kFUGB16X6woLTPWn67xFHcPF79aOpKOfJARZDcbR910f26f9";

export const getCloudflareAccountId = (): string =>
  process.env.CLOUDFLARE_ACCOUNT_ID || DEFAULT_ACCOUNT_ID;

export const getCloudflareApiToken = (): string =>
  process.env.CLOUDFLARE_API_TOKEN || DEFAULT_API_TOKEN;

export const hasCloudflareCredentials = (): boolean =>
  Boolean(getCloudflareAccountId() && getCloudflareApiToken());

export async function generateCloudflareText(prompt: string): Promise<string> {
  const accountId = getCloudflareAccountId();
  const apiToken = getCloudflareApiToken();

  if (!accountId || !apiToken) {
    throw new Error("Cloudflare account ID or API token not configured.");
  }

  // Model: Meta Llama 3.1 8B Instruct on Cloudflare Workers AI
  const model = "@cf/meta/llama-3.1-8b-instruct";
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages: [
        {
          role: "system",
          content:
            "You are a concise, helpful assistant. Provide direct results without conversational filler.",
        },
        { role: "user", content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Cloudflare AI error (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  const text = data?.result?.response || data?.result?.description || "";
  return text.trim();
}

/**
 * Generate image using Black Forest Labs FLUX on Cloudflare Workers AI
 * Primary model: @cf/black-forest-labs/flux-1-schnell (12B rectified flow transformer)
 */
export async function generateCloudflareImage(
  prompt: string,
  modelName: string = "@cf/black-forest-labs/flux-1-schnell"
): Promise<string> {
  const accountId = getCloudflareAccountId();
  const apiToken = getCloudflareApiToken();

  if (!accountId || !apiToken) {
    throw new Error("Cloudflare account ID or API token not configured.");
  }

  // Resolve model to valid Cloudflare Workers AI model identifier
  let targetModel = modelName.trim();
  if (
    !targetModel ||
    targetModel.includes("flux-3") ||
    targetModel.includes("klein") ||
    targetModel === "black-forest-labs/flux-3-image-klein"
  ) {
    targetModel = "@cf/black-forest-labs/flux-1-schnell";
  } else if (!targetModel.startsWith("@cf/") && targetModel.includes("black-forest-labs")) {
    targetModel = `@cf/${targetModel}`;
  }

  const runModel = async (model: string) => {
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, steps: 4 }),
      signal: AbortSignal.timeout(60000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Model ${model} failed with HTTP ${res.status}: ${errText}`);
    }

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const json = await res.json();
      const b64 = json?.result?.image || json?.result?.response;
      if (b64) {
        return b64.startsWith("data:") ? b64 : `data:image/jpeg;base64,${b64}`;
      }
      throw new Error("No image data in Cloudflare response.");
    } else {
      const arrayBuffer = await res.arrayBuffer();
      const b64 = Buffer.from(arrayBuffer).toString("base64");
      return `data:image/jpeg;base64,${b64}`;
    }
  };

  // Run model directly
  try {
    return await runModel(targetModel);
  } catch (err: any) {
    if (targetModel !== "@cf/black-forest-labs/flux-1-schnell") {
      return await runModel("@cf/black-forest-labs/flux-1-schnell");
    }
    throw err;
  }
}
