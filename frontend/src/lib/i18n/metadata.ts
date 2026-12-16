import type { Metadata } from "next";
import { LOCALES, OG_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
import type { AppRoute } from "@/lib/constants/routes";

/**
 * Per-page metadata: localised title and description, a canonical URL for
 * this language, and hreflang alternates so search engines can offer the
 * other language.
 */
export function pageMetadata(locale: Locale, route: AppRoute, title: string | undefined, description: string): Metadata {
  const languages = Object.fromEntries(LOCALES.map((l) => [l, localePath(l, route)]));
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: localePath(locale, route),
      languages: { ...languages, "x-default": localePath("en", route) },
    },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      url: localePath(locale, route),
      description,
      ...(title ? { title } : {}),
    },
  };
}
