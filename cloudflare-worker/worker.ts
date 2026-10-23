/**
 * Cloudflare Worker Backend for "The Quick Toolz"
 * Features:
 *  1. Google OAuth Token Verification (/api/auth/google)
 *  2. Cloudflare Workers AI FLUX Image Generation (/api/generate-image)
 *  3. Admin Access Role Control
 *  4. CORS Preflight & Error Shielding with Headers on ALL responses
 */

export interface Env {
  GOOGLE_CLIENT_ID: string;
  ADMIN_EMAIL: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CLOUDFLARE_API_TOKEN?: string;
  AI?: any; // Cloudflare Workers AI binding
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. Handle CORS Preflight at the very beginning
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      // 2. Health check
      if (url.pathname === "/api/health" || url.pathname === "/health") {
        return json({
          ok: true,
          status: "healthy",
          runtime: "Cloudflare Workers Edge",
          timestamp: new Date().toISOString(),
        });
      }

      // 3. Google OAuth Token Verification Endpoint
      if ((url.pathname === "/api/auth/google" || url.pathname === "/auth/google") && request.method === "POST") {
        const body: any = await request.json().catch(() => ({}));
        const credential = body.credential || body.token;

        if (!credential) {
          return json({ error: "Missing credential token" }, 400);
        }

        const googleRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
        );

        if (!googleRes.ok) {
          return json({ error: "Invalid Google token" }, 401);
        }

        const payload: any = await googleRes.json();
        const expectedClientId =
          env.GOOGLE_CLIENT_ID ||
          "602843240218-555k1r9as1p4b55loeootccphnsejjmd.apps.googleusercontent.com";

        if (expectedClientId && payload.aud !== expectedClientId) {
          return json({ error: "Google token audience mismatch" }, 401);
        }

        const adminEmail = (env.ADMIN_EMAIL || "princegamer14140@gmail.com").toLowerCase().trim();
        const userEmail = (payload.email || "").toLowerCase().trim();
        const isAdmin = userEmail === adminEmail;

        return json({
          ok: true,
          user: {
            name: payload.name || payload.given_name || "User",
            email: payload.email,
            avatar: payload.picture,
            joinedAt: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
            isAdmin,
            role: isAdmin ? "admin" : "user",
          },
          isAdmin,
        });
      }

      // 4. Cloudflare Workers AI Image Generator Endpoint (Listens to exact paths)
      if (
        url.pathname === "/api/generate-image" ||
        url.pathname === "/api/generate/image" ||
        url.pathname === "/ai/image" ||
        url.pathname === "/generate-image"
      ) {
        if (request.method !== "POST") {
          return json({ error: `Method ${request.method} Not Allowed for ${url.pathname}. Use POST.` }, 405);
        }

        const { prompt, num_steps = 4 } = (await request.json().catch(() => ({}))) as any;

        if (!prompt) {
          return json({ error: "Prompt is required" }, 400);
        }

        // If using Cloudflare AI Binding
        if (env.AI) {
          try {
            const aiResult: any = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
              prompt,
              num_steps: Math.min(8, Number(num_steps) || 4),
            });

            let base64Image = "";
            if (aiResult instanceof ArrayBuffer || ArrayBuffer.isView(aiResult)) {
              const bytes = new Uint8Array(aiResult as ArrayBuffer);
              let binary = "";
              for (let i = 0; i < bytes.byteLength; i++) {
                binary += String.fromCharCode(bytes[i]);
              }
              base64Image = btoa(binary);
            } else if (aiResult && typeof aiResult === "object" && aiResult.image) {
              base64Image = aiResult.image;
            } else if (typeof aiResult === "string") {
              base64Image = aiResult;
            }

            if (!base64Image) {
              return json({ error: "Failed to generate image from AI binding" }, 500);
            }

            return json({
              image: `data:image/jpeg;base64,${base64Image}`,
            });
          } catch (aiErr: any) {
            return json({ error: `AI Binding Error: ${aiErr.message || "Unknown error"}` }, 500);
          }
        }

        // Fallback: Using Cloudflare REST API via Account ID & Token
        if (env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_API_TOKEN) {
          const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
          const cfRes = await fetch(cfUrl, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ prompt, num_steps: 4 }),
          });

          if (!cfRes.ok) {
            const errText = await cfRes.text();
            return json({ error: `Cloudflare AI API returned ${cfRes.status}: ${errText}` }, 502);
          }

          const imgBuffer = await cfRes.arrayBuffer();
          const bytes = new Uint8Array(imgBuffer);
          let binary = "";
          for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          const base64Image = btoa(binary);

          return json({
            image: `data:image/jpeg;base64,${base64Image}`,
          });
        }

        return json({ error: "Cloudflare AI credentials not configured in Worker environment" }, 500);
      }

      // If method is not handled for API routes, return 405 Method Not Allowed explicitly
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/ai/")) {
        return json({ error: `Method ${request.method} Not Allowed for ${url.pathname}` }, 405);
      }

      // 404 Route Not Found
      return json({ error: "Route not found" }, 404);
    } catch (err: any) {
      return json({ error: err.message || "Internal Worker Error" }, 500);
    }
  },
};
