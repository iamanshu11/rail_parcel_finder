import { NextResponse, type NextRequest } from "next/server";
import { buildContentSecurityPolicy, createNonce } from "@/lib/security/headers";

/**
 * Adds a per-request nonce-based Content-Security-Policy (ADR-0002).
 *
 * The nonce goes on the request (so Next.js and the root layout can read it
 * while rendering) and the same policy goes on the response. Nothing else is
 * done here: no logging, no request inspection, no PRR handling (the app
 * never puts a PRR in a URL).
 */
export function proxy(request: NextRequest) {
  const nonce = createNonce();
  const csp = buildContentSecurityPolicy({ nonce, isDev: process.env.NODE_ENV === "development" });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages only: skip static files, image optimisation and metadata files.
      source:
        "/((?!_next/static|_next/image|icon.svg|opengraph-image|robots.txt|sitemap.xml|manifest.webmanifest).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
