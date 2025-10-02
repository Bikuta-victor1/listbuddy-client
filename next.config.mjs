// ─────────────────────────────────────────────────────────────────────────────
// WHAT THIS FILE DOES
// Wraps the Next.js config with next-pwa so that in PRODUCTION builds
// it generates a service worker that caches static assets and helps
// make the app installable/offline-friendly.
// ─────────────────────────────────────────────────────────────────────────────
import withPWA from "next-pwa";

const isProd = process.env.NODE_ENV === "production";

export default withPWA({
  // Where the SW and related files will be output
  dest: "public",
  // Keep SW off in dev so hot reload works smoothly
  disable: !isProd,
  // Auto-register the SW on load
  register: true,
  // Let a new SW activate without waiting for a page refresh
  skipWaiting: true,
})({
  // App Router is now stable in Next.js 13.4+
});
