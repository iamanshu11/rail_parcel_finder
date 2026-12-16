import type { NextConfig } from "next";
import { buildOcrAssetHeaders, buildStaticSecurityHeaders } from "./src/lib/security/headers";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  // create-next-app 16.5.2 enabled Cache Components and Partial Prefetching.
  // They are turned off on purpose: Next.js documents Partial Prerendering as
  // incompatible with a nonce-based CSP, and a strict CSP without
  // 'unsafe-inline' needs nonces. Revisit when Next.js supports both
  // (docs/DECISIONS/0002-strict-csp-with-nonces.md).
  cacheComponents: false,
  partialPrefetching: false,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Do not advertise the framework in responses.
  poweredByHeader: false,
  reactStrictMode: true,

  async headers() {
    return [
      { source: "/:path*", headers: buildStaticSecurityHeaders({ isDev }) },
      // Self-hosted OCR engine (receipt scanning). See buildOcrAssetHeaders.
      { source: "/ocr/:path*", headers: buildOcrAssetHeaders() },
    ];
  },
};

export default nextConfig;
