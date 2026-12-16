import type { MetadataRoute } from "next";
import { en } from "@/lib/i18n/dictionaries/en";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: en.meta.siteName,
    short_name: en.meta.shortName,
    description: en.meta.description,
    // "/" is redirected to the visitor's preferred language by the proxy.
    start_url: "/",
    display: "standalone",
    background_color: "#070f22",
    theme_color: "#070f22",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
