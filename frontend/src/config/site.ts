/**
 * Public site configuration.
 *
 * NEXT_PUBLIC_* variables are inlined into the browser bundle and are public.
 * Never put secrets in them. This app has no secrets in Phase 1.
 */
const FALLBACK_SITE_URL = "http://localhost:3000";

function resolveSiteUrl(raw: string | undefined): URL {
  if (!raw) return new URL(FALLBACK_SITE_URL);
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return new URL(FALLBACK_SITE_URL);
    }
    return url;
  } catch {
    return new URL(FALLBACK_SITE_URL);
  }
}

export const siteConfig = {
  name: "Indian Railway Parcel Tracker",
  shortName: "Parcel Tracker",
  description:
    "Enter your 10-digit PRR number and continue to the official Indian Railways parcel tracking facility. An independent assistance tool, not affiliated with Indian Railways.",
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  locale: "en_IN",
  independenceStatement:
    "This is an independent parcel tracking assistance application. It is not affiliated with, endorsed by or operated by Indian Railways, CRIS or the Ministry of Railways.",
} as const;
