import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();

  // Get configuration from environment
  const PORT = Number(process.env.PORT || 3000);
  const ORKIO_API_BASE =
    process.env.ORKIO_API_BASE || process.env.VITE_ORKIO_API_BASE || "";

  // Determine static path based on environment
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  console.log(`[ORKIO Server] Starting on port ${PORT}`);
  console.log(`[ORKIO Server] API Base: ${ORKIO_API_BASE || "(not configured)"}`);
  console.log(`[ORKIO Server] Static path: ${staticPath}`);

  // CRITICAL: Serve /config.js with runtime configuration
  // This MUST be served before static files to ensure it's always fresh
  app.get("/config.js", (_req: Request, res: Response) => {
    res.type("application/javascript");

    // Generate config.js with runtime values
    const configJs = `
// ORKIO Frontend Runtime Configuration
// Generated at: ${new Date().toISOString()}
// This file is generated server-side with environment variables

(function() {
  const apiBase = "${ORKIO_API_BASE}";
  
  if (!apiBase) {
    console.warn("[ORKIO Config] ORKIO_API_BASE is not configured. Set it in Railway environment variables.");
  }
  
  window.__ORKIO_API_BASE__ = apiBase;
  console.log("[ORKIO Config] API Base configured:", apiBase || "(empty - check ORKIO_API_BASE env var)");
})();
    `.trim();

    res.send(configJs);
  });

  // Serve static files from dist/public
  app.use(express.static(staticPath));

  // SPA fallback: all routes serve index.html for client-side routing
  app.get("*", (_req: Request, res: Response) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  // Start server
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ORKIO Server] ✅ Listening on http://0.0.0.0:${PORT}`);
    console.log(`[ORKIO Server] ✅ Frontend available at http://localhost:${PORT}`);
    console.log(`[ORKIO Server] ✅ Config available at http://localhost:${PORT}/config.js`);
  });
}

startServer().catch((error) => {
  console.error("[ORKIO Server] Fatal error:", error);
  process.exit(1);
});
