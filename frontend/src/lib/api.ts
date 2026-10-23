// API base URL is taken from Vite environment variables
export const API = import.meta.env.VITE_API_URL || "";

async function request(path: string, opts?: RequestInit) {
  let res: Response;
  
  // Construct full URL safely
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl = path.startsWith("http") ? path : `${API}${cleanPath}`;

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
 * Sends Google OAuth credential to Cloudflare Workers.
 */
export async function verifyGoogleTokenWithBackend(credential: string) {
  // Note: Path explicitly includes /api to match backend route
  return post("/api/auth/google", { credential });
}
