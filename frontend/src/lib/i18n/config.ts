/**
 * Supported languages. URLs are prefixed with the locale (/en/help, /hi/help)
 * so each language has its own indexable address (Next.js i18n guide).
 */
export const LOCALES = ["en", "hi"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** BCP 47 tags for <html lang> and Intl formatting. */
export const HTML_LANG: Record<Locale, string> = { en: "en-IN", hi: "hi-IN" };
export const OG_LOCALE: Record<Locale, string> = { en: "en_IN", hi: "hi_IN" };

/** Native names, shown in the language switcher. */
export const LOCALE_NAMES: Record<Locale, { short: string; long: string }> = {
  en: { short: "EN", long: "English" },
  hi: { short: "हिं", long: "हिन्दी" },
};

/**
 * Picks a locale from an Accept-Language header. Hindi is chosen only when the
 * browser prefers it over English; everything else falls back to English.
 * No cookies are used (the privacy policy promises none).
 */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;
  const ranked = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const quality = q ? Number.parseFloat(q.slice(2)) : 1;
      return { lang: tag.toLowerCase().split("-")[0] ?? "", quality: Number.isFinite(quality) ? quality : 0, index };
    })
    .filter((entry) => entry.lang && entry.quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);
  const match = ranked.find((entry) => hasLocale(entry.lang));
  return match && hasLocale(match.lang) ? match.lang : DEFAULT_LOCALE;
}

/** Builds an in-app path for a locale: localePath("hi", "/help") → "/hi/help". */
export function localePath(locale: Locale, route: string): string {
  return route === "/" ? `/${locale}` : `/${locale}${route}`;
}

/** Swaps the locale prefix of a pathname, keeping the rest of the route. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const segments = pathname.split("/");
  if (segments[1] && hasLocale(segments[1])) segments[1] = target;
  else segments.splice(1, 0, target);
  const path = segments.join("/").replace(/\/$/, "");
  return path || `/${target}`;
}

/** The route without its locale prefix ("/hi/help" → "/help", "/en" → "/"). */
export function stripLocale(pathname: string): string {
  const segments = pathname.split("/");
  if (segments[1] && hasLocale(segments[1])) segments.splice(1, 1);
  const path = segments.join("/");
  return path === "" ? "/" : path;
}
