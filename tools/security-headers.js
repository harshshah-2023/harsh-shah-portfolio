import { pathToFileURL } from "node:url";

/**
 * HTTP security headers for the static site - the single source for both
 * `vite preview` (vite.config.js) and the values pasted into Render
 * (Static Site -> Settings -> Headers, path `/*`), plus the Cache-Control
 * rules below. Print them with:
 *
 *   node tools/security-headers.js
 *
 * The CSP ships as *Report-Only*: violations are logged in the browser
 * console but nothing is blocked. Switch the header name to
 * `Content-Security-Policy` only after a clean run (see SECURITY_AUDIT.md).
 *
 * The script hashes are the inline scripts in index.html (home hero preload;
 * blog theme, before first paint) and tools/blog/static-output.js (the "js" class on
 * prerendered pages). Editing either script changes its hash;
 * tests/build-output.test.js fails until these are updated. Hashes are of
 * the LF-normalised text, as browsers compute them (a Windows CRLF checkout
 * hashes differently on disk but not in the browser).
 */
const INLINE_SCRIPT_HASHES = [
  "'sha256-ivaK/vJujIEpZtoYme1TPkp8VVKWDHi1BAhwFLQ3/T4='", // index.html home hero preload
  "'sha256-mCLIkIdJy2lOHYyhtVutZJz6PL6re9rowFn0m+W5GLw='", // index.html theme script
  "'sha256-qOhFsq0QMV2REqNwk5hGH5bZE9SkX6gt6yeyKdYPv+U='", // prerendered "js" class
];

export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' ${INLINE_SCRIPT_HASHES.join(" ")}`,
  // React style props (e.g. Contact glows) and the prerender <style> use inline styles.
  "style-src 'self' 'unsafe-inline'",
  // Fonts are self-hosted (@fontsource-variable).
  "font-src 'self'",
  "img-src 'self' data:",
  // Contact form (EmailJS REST API).
  "connect-src 'self' https://api.emailjs.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const SECURITY_HEADERS = {
  "Content-Security-Policy-Report-Only": CONTENT_SECURITY_POLICY,
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

/**
 * Cache-Control rules, one per path in Render (Static Site -> Settings ->
 * Headers).
 *
 * - /assets/* : Vite output with content-hashed names; a changed file is a new
 *   URL, so cache for a year and never revalidate.
 * - /img/*    : public images with versioned names (rename on change; see
 *   src/Pages/Home.jsx). Same treatment.
 * - /*        : everything else (HTML, sitemap, icons) revalidates, so a deploy
 *   is visible at once and HTML never points at deleted hashed assets.
 */
export const CACHE_RULES = [
  { path: "/assets/*", value: "public, max-age=31536000, immutable" },
  { path: "/img/*", value: "public, max-age=31536000, immutable" },
  { path: "/*", value: "public, max-age=0, must-revalidate" },
];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("# Security headers (path /*)\n");
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) console.log(`${name}\n  ${value}\n`);
  console.log("# Cache-Control (one rule per path)\n");
  for (const { path, value } of CACHE_RULES) console.log(`${path}\n  Cache-Control: ${value}\n`);
}
