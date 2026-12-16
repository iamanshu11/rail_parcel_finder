// Imported by src/proxy.ts (via lib/security/headers.ts): no imports, no
// Node-only APIs.

/**
 * Microsoft Clarity (usage analytics and session replay), ADR-0008.
 *
 * - Loaded only on the production deployment (Vercel sets VERCEL_ENV), so
 *   local runs, tests and preview deployments send nothing.
 * - Every element that can show a PRR carries data-clarity-mask, so the PRR
 *   is replaced by placeholders in recordings. The PRR is never in a URL.
 * - Disclosed on the privacy page and in the footer.
 */
export const CLARITY_PROJECT_ID = "ztythvsve2";

/** Origins Clarity loads its script from and sends data to. */
export const CLARITY_SCRIPT_ORIGIN = "https://www.clarity.ms";
export const CLARITY_CONNECT_ORIGINS = ["https://*.clarity.ms", "https://c.bing.com"] as const;

export function isAnalyticsEnabled(vercelEnv: string | undefined = process.env.VERCEL_ENV): boolean {
  return vercelEnv === "production";
}

/**
 * Microsoft's standard loader, as a constant with no user data. It runs only
 * because the root layout gives it the request's CSP nonce; 'strict-dynamic'
 * then trusts the clarity.ms script it inserts.
 */
export const CLARITY_INIT_SCRIPT = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="${CLARITY_SCRIPT_ORIGIN}/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_PROJECT_ID}");`;

/** Spread onto any element whose content may include a PRR. */
export const MASK_FROM_ANALYTICS = { "data-clarity-mask": "true" } as const;
