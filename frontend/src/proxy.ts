import { NextResponse, type NextRequest } from "next/server";
import { buildContentSecurityPolicy, createNonce } from "@/lib/security/headers";
import { hasLocale, negotiateLocale } from "@/lib/i18n/config";
import { isAnalyticsEnabled } from "@/lib/analytics/clarity";

/**
 * Runs before every page request and does two things:
 *
 * 1. Language routing. Pages live under /en/… and /hi/…; a path without a
 *    locale (/, /help) is redirected to the browser's preferred supported
 *    language (Accept-Language). No cookie is set.
 * 2. A per-request nonce-based Content-Security-Policy (ADR-0002). The nonce
 *    goes on the request (so Next.js and the root layout can read it) and the
 *    same policy goes on the response.
 *
 * Nothing else: no logging, no request inspection, no PRR handling (the app
 * never puts a PRR in a URL).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1] ?? "";

  if (!hasLocale(firstSegment)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${negotiateLocale(request.headers.get("accept-language"))}${pathname === "/" ? "" : pathname}`;
    const redirect = NextResponse.redirect(url);
    redirect.headers.set("Vary", "Accept-Language");
    return redirect;
  }

  const nonce = createNonce();
  const csp = buildContentSecurityPolicy({
    nonce,
    isDev: process.env.NODE_ENV === "development",
    analytics: isAnalyticsEnabled(),
  });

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
      // Pages only: skip Next internals, metadata images and any file with an
      // extension (robots.txt, sitemap.xml, icon.svg, /ocr/… engine files).
      source: "/((?!_next/static|_next/image|opengraph-image|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
