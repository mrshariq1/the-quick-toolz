export const API = import.meta.env.VITE_API_URL || "/api";

async function request(path: string, opts?: RequestInit) {
  let res: Response;
  const fullUrl = path.startsWith("http") ? path : `${API}${path.startsWith("/") ? "" : "/"}${path}`;

  // Attach token from storage if available
  const authRaw = localStorage.getItem("tqt_user");
  let token = "";
  try {
    if (authRaw) {
      const parsed = JSON.parse(authRaw);
      token = parsed.token || "";
    }
  } catch {
    /* ignore */
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts?.headers as Record<string, string> || {}),
  };
  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    res = await fetch(fullUrl, {
      ...opts,
      headers,
    });
  } catch {
    throw new Error("Can’t reach the server. Please check your connection and try again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Server returned ${res.status}. Try again in a moment.`);
  }
  return data;
}

export const get = (path: string) => request(path);

export const post = (path: string, body: unknown) =>
  request(path, {
    method: "POST",
    body: JSON.stringify(body),
  });

/**
 * Sends Google OAuth credential (JWT ID token) to Cloudflare Workers or backend server
 * for cryptographically secure server-side validation.
 */
export async function verifyGoogleTokenWithBackend(credential: string) {
  return post("/auth/google", { credential });
}

