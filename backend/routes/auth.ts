import { Router, type Request, type Response } from "express";

const router = Router();

// Endpoint to provide Google Client ID and status
router.get("/config", (_req: Request, res: Response) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "";
  res.json({
    googleClientId: clientId,
    hasGoogleAuth: Boolean(clientId),
  });
});

// Endpoint to verify Google OAuth ID token (server-side verification)
router.post("/google", async (req: Request, res: Response) => {
  const { credential } = req.body || {};
  if (!credential) {
    return res.status(400).json({ error: "Missing credential token" });
  }

  try {
    // Verify with Google tokeninfo endpoint
    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!r.ok) {
      throw new Error("Invalid Google token");
    }
    const payload = await r.json();

    // Verify audience if GOOGLE_CLIENT_ID is set
    const expectedClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
    if (expectedClientId && payload.aud !== expectedClientId) {
      return res.status(401).json({ error: "Google token audience mismatch" });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || process.env.VITE_ADMIN_EMAIL || "princegamer14140@gmail.com").toLowerCase().trim();
    const userEmail = (payload.email || "").toLowerCase().trim();
    const isAdmin = userEmail === adminEmail;

    return res.json({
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
  } catch (err: any) {
    res.status(401).json({ error: err.message || "Failed to verify Google token" });
  }
});

// Server-side Admin Login endpoint (Email & Password)
router.post("/admin/login", async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || process.env.VITE_ADMIN_EMAIL || "shariqrx50@gmail.com").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "shariq.123";

  if (email.toLowerCase().trim() === adminEmail && password === adminPassword) {
    return res.json({
      ok: true,
      token: "tqt_admin_jwt_" + Date.now(),
      email: adminEmail,
      message: "Admin authenticated successfully",
    });
  } else {
    return res.status(401).json({ error: "Invalid Email or Password" });
  }
});

export default router;

