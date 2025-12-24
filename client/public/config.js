// ORKIO Frontend Runtime Configuration (Development Fallback)
// This file is overridden by server/index.ts in production
// In development, this provides a fallback configuration

(function() {
  // Check if already configured by server
  if (window.__ORKIO_API_BASE__) {
    console.log("[ORKIO Config] Already configured by server");
    return;
  }

  // Development fallback: use current origin
  const apiBase = window.location.origin;
  window.__ORKIO_API_BASE__ = apiBase;
  
  console.log("[ORKIO Config] Using development fallback:", apiBase);
})();
