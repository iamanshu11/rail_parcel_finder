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

/**
 * Language-independent settings. Translated names, descriptions and the
 * independence statement live in src/lib/i18n/dictionaries.
 */
export const siteConfig = {
  /** English name, used where no locale applies (manifest, OG image). */
  name: "Indian Railway Parcel Tracker",
  shortName: "Parcel Tracker",
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
} as const;
