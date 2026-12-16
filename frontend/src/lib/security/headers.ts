// Imported by next.config.ts and src/proxy.ts: keep imports relative and
// free of Node-only modules.
import { CLARITY_CONNECT_ORIGINS, CLARITY_SCRIPT_ORIGIN } from "../analytics/clarity";

/**
 * Builds the Content-Security-Policy for one response.
 *
 * Strategy (ADR-0002): a fresh nonce per request, generated in src/proxy.ts.
 * Next.js reads the nonce from this header and applies it to its own inline
 * and framework scripts; the root layout applies it to the theme script.
 *
 * - script-src: nonce + 'strict-dynamic'. No 'unsafe-inline' in production.
 *   'unsafe-eval' only in development (React dev tooling needs it).
 * - connect-src 'self': the browser never calls an external API; in
 *   particular nothing is ever sent to a railway endpoint. With analytics
 *   on (production only, ADR-0008) Clarity's origins are added to
 *   connect-src and img-src, and its script origin to script-src as a
 *   fallback for browsers without 'strict-dynamic'.
 * - frame-ancestors 'none': the site cannot be framed (clickjacking).
 * - form-action 'self': forms cannot post elsewhere.
 */
export function buildContentSecurityPolicy({
  nonce,
  isDev,
  analytics = false,
}: {
  nonce: string;
  isDev: boolean;
  analytics?: boolean;
}): string {
  const clarity = analytics ? [...CLARITY_CONNECT_ORIGINS] : [];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(analytics ? [CLARITY_SCRIPT_ORIGIN] : []),
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    "style-src": isDev ? ["'self'", "'unsafe-inline'"] : ["'self'", `'nonce-${nonce}'`],
    "img-src": ["'self'", "data:", "blob:", ...clarity],
    "font-src": ["'self'"],
    "connect-src": [...(isDev ? ["'self'", "ws:"] : ["'self'"]), ...clarity],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "manifest-src": ["'self'"],
    // The OCR worker is loaded from /ocr/<version>/worker.min.js (same origin).
    "worker-src": ["'self'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  if (!isDev) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

/** 128 bits from the Web Crypto API, base64-encoded. Works in Node and edge runtimes. */
export function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export interface HeaderEntry {
  key: string;
  value: string;
}

/**
 * Static security headers applied to every response from next.config.ts.
 * The CSP is not here because it needs a per-request nonce (src/proxy.ts).
 */
export function buildStaticSecurityHeaders({ isDev }: { isDev: boolean }): HeaderEntry[] {
  const headers: HeaderEntry[] = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    // No referrer is sent anywhere, including to the official portal.
    { key: "Referrer-Policy", value: "no-referrer" },
    // Legacy equivalent of frame-ancestors 'none' for older browsers.
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), clipboard-write=(self)",
    },
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
    { key: "X-DNS-Prefetch-Control", value: "off" },
  ];
  if (!isDev) {
    // Only meaningful over HTTPS; browsers ignore it on plain HTTP.
    headers.push({ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" });
  }
  return headers;
}

/**
 * Headers for the self-hosted OCR engine under /ocr/<version>/ (see
 * src/lib/scan/ocr-assets.ts). The worker runs with its own policy:
 * same-origin scripts and fetches only, plus 'wasm-unsafe-eval', which lets
 * it compile WebAssembly but NOT evaluate JavaScript strings. The page's own
 * CSP is unchanged. Files are versioned by folder, so they can be cached
 * as immutable.
 */
export function buildOcrAssetHeaders(): HeaderEntry[] {
  return [
    {
      key: "Content-Security-Policy",
      value: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'",
    },
    { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
  ];
}
