import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const priorities: Record<string, number> = { [ROUTES.home]: 1, [ROUTES.help]: 0.8 };
  return Object.values(ROUTES).map((path) => ({
    url: new URL(path, siteConfig.url).toString(),
    changeFrequency: "monthly",
    priority: priorities[path] ?? 0.5,
  }));
}
