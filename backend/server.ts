import "dotenv/config";
import express, { type Request, type Response } from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import toolsRouter from "./routes/tools";
import aiRouter from "./routes/ai";
import contactRouter from "./routes/contact";
import authRouter from "./routes/auth";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "15mb" }));

// -------------------------------------------------------------
// Backend API Endpoints (Keeps AI Keys & Tokens Strictly Secret)
// -------------------------------------------------------------

// Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: "TheQuickToolz Full-Stack API",
    timestamp: new Date().toISOString(),
    aiSecretConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.CLOUDFLARE_API_TOKEN),
  });
});

// Mount modular backend routes
app.use("/api", toolsRouter);
app.use("/api", aiRouter);
app.use("/api/contact", contactRouter);
app.use("/api/auth", authRouter);

// -------------------------------------------------------------
// Dev & Production Server Mounting
// -------------------------------------------------------------
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    // Mount Vite dev server in middleware mode
    const vite = await createViteServer({
      root: "frontend",
      server: {
        middlewareMode: true,
        host: "0.0.0.0",
        port: PORT,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.resolve(process.cwd(), "frontend", "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`⚡ The Quick Toolz server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
