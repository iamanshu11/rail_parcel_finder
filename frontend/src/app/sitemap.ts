import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";
import { LOCALES, localePath } from "@/lib/i18n/config";

/** Every page in every language, each listing its other-language alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const priorities: Record<string, number> = { [ROUTES.home]: 1, [ROUTES.help]: 0.8 };
  const absolute = (path: string) => new URL(path, siteConfig.url).toString();

  return Object.values(ROUTES).flatMap((route) =>
    LOCALES.map((locale) => ({
      url: absolute(localePath(locale, route)),
      changeFrequency: "monthly" as const,
      priority: priorities[route] ?? 0.5,
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, absolute(localePath(l, route))])) },
    })),
  );
}
