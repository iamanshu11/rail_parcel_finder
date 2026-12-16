import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { vercelProductionUrl } from "@/config/site";
import { CLARITY_INIT_SCRIPT, CLARITY_PROJECT_ID, isAnalyticsEnabled } from "@/lib/analytics/clarity";
import {
  buildContentSecurityPolicy,
  buildStaticSecurityHeaders,
  createNonce,
} from "@/lib/security/headers";

const SRC = join(__dirname, "..", "..", "src");

function sourceFiles(dir = SRC): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const files = sourceFiles().map((path) => ({
  path: relative(SRC, path),
  text: readFileSync(path, "utf8"),
}));

function directive(policy: string, name: string): string {
  return policy.split("; ").find((d) => d.startsWith(`${name} `)) ?? "";
}

describe("Content-Security-Policy", () => {
  const nonce = "abc123==";
  const prod = buildContentSecurityPolicy({ nonce, isDev: false });

  it("uses a nonce and strict-dynamic, without unsafe-inline or unsafe-eval in production", () => {
    const scriptSrc = directive(prod, "script-src");
    expect(scriptSrc).toContain(`'nonce-${nonce}'`);
    expect(scriptSrc).toContain("'strict-dynamic'");
    expect(prod).not.toContain("unsafe-inline");
    expect(prod).not.toContain("unsafe-eval");
  });

  it("blocks framing, plugins, foreign form targets and external connections", () => {
    expect(directive(prod, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(prod, "object-src")).toBe("object-src 'none'");
    expect(directive(prod, "form-action")).toBe("form-action 'self'");
    expect(directive(prod, "connect-src")).toBe("connect-src 'self'");
    expect(prod).not.toContain("indianrail");
  });

  it("only relaxes script rules in development", () => {
    expect(directive(buildContentSecurityPolicy({ nonce, isDev: true }), "script-src")).toContain("'unsafe-eval'");
  });

  it("generates unpredictable nonces", () => {
    const nonces = new Set(Array.from({ length: 50 }, () => createNonce()));
    expect(nonces.size).toBe(50);
    for (const n of nonces) expect(n).toMatch(/^[A-Za-z0-9+/]{22}==$/);
  });
});

describe("static security headers", () => {
  const byKey = (isDev: boolean) =>
    Object.fromEntries(buildStaticSecurityHeaders({ isDev }).map((h) => [h.key, h.value]));

  it("sets the baseline headers", () => {
    const headers = byKey(false);
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Referrer-Policy"]).toBe("no-referrer");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Permissions-Policy"]).toContain("camera=()");
    expect(headers["Strict-Transport-Security"]).toMatch(/max-age=\d+/);
  });

  it("does not send HSTS in development", () => {
    expect(byKey(true)["Strict-Transport-Security"]).toBeUndefined();
  });
});

describe("source code guarantees", () => {
  it("uses dangerouslySetInnerHTML only for constant scripts in the root layout", () => {
    const users = files.filter((f) => f.text.includes("dangerouslySetInnerHTML")).map((f) => f.path);
    expect(users).toEqual(["app/[lang]/layout.tsx"]);
    const layout = files.find((f) => f.path === "app/[lang]/layout.tsx")!.text;
    const inlined = [...layout.matchAll(/__html: ([A-Z_]+)/g)].map((m) => m[1]);
    expect(inlined).toEqual(["THEME_INIT_SCRIPT", "CLARITY_INIT_SCRIPT"]);
    expect(layout).toMatch(/isAnalyticsEnabled\(\) \? <script nonce=\{nonce\}/);
  });

  it("makes no network requests from application code", () => {
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/\bfetch\s*\(/);
      expect(text, path).not.toMatch(/XMLHttpRequest|sendBeacon|new WebSocket|EventSource/);
    }
  });

  it("never references undocumented railway endpoints", () => {
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/onlinestatusI|CRISPMSRestful|stnhelpAjax|AdvMRAjax|\.do\b/);
    }
  });

  it("defines the official portal URL in exactly one place", () => {
    const definers = files.filter((f) => f.text.includes('"https://parcel.indianrail.gov.in')).map((f) => f.path);
    expect(definers).toEqual(["lib/constants/app.ts"]);
  });

  it("reads no secret environment variables", () => {
    const envReads = files.flatMap((f) => [...f.text.matchAll(/process\.env\.([A-Z0-9_]+)/g)].map((m) => m[1]));
    for (const name of envReads) {
      expect(["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL", "NODE_ENV", "VERCEL_ENV"]).toContain(name);
    }
  });

  it("only turns a plain Vercel hostname into a site URL", () => {
    expect(vercelProductionUrl("rail-parcel-finder.vercel.app")).toBe("https://rail-parcel-finder.vercel.app");
    expect(vercelProductionUrl(undefined)).toBeUndefined();
    expect(vercelProductionUrl("evil.com/path?x=1")).toBeUndefined();
    expect(vercelProductionUrl("https://x.vercel.app")).toBeUndefined();
  });

  it("includes no advertising SDKs and no analytics other than Clarity", () => {
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/googletagmanager|google-analytics|gtag\(|@vercel\/analytics|posthog|mixpanel|segment\.com|doubleclick|adsbygoogle/i);
    }
    const clarityFiles = files.filter((f) => /https:\/\/[a-z.*]*clarity\.ms/.test(f.text)).map((f) => f.path);
    expect(clarityFiles).toEqual(["lib/analytics/clarity.ts"]);
  });

  it("loads Clarity only on the production deployment", () => {
    expect(isAnalyticsEnabled("production")).toBe(true);
    for (const env of [undefined, "preview", "development", ""]) expect(isAnalyticsEnabled(env)).toBe(false);
  });

  it("uses a constant Clarity loader with the project id", () => {
    expect(CLARITY_INIT_SCRIPT).toContain(`"${CLARITY_PROJECT_ID}"`);
    expect(CLARITY_INIT_SCRIPT).toContain('"https://www.clarity.ms/tag/"+i');
  });

  it("allows Clarity's origins in the CSP only when analytics is on", () => {
    const off = buildContentSecurityPolicy({ nonce: "n", isDev: false });
    expect(off).not.toContain("clarity");
    expect(off).toContain("connect-src 'self';");
    const on = buildContentSecurityPolicy({ nonce: "n", isDev: false, analytics: true });
    expect(on).toContain("connect-src 'self' https://*.clarity.ms https://c.bing.com");
    expect(on).toContain("img-src 'self' data: blob: https://*.clarity.ms https://c.bing.com");
    expect(on).toMatch(/script-src 'self' 'nonce-n' 'strict-dynamic' https:\/\/www\.clarity\.ms/);
    expect(on).not.toMatch(/unsafe-inline|unsafe-eval/);
  });

  it("masks every PRR-showing area from analytics recordings", () => {
    const workspace = files.find((f) => f.path === "components/tracking/TrackingWorkspace.tsx")!.text;
    expect(workspace).toMatch(/<div \{\.\.\.MASK_FROM_ANALYTICS\}/);
    expect(files.find((f) => f.path === "components/common/Modal.tsx")!.text).toContain("{...MASK_FROM_ANALYTICS}");
    // Components that render a PRR must live inside the masked workspace.
    const page = files.find((f) => f.path === "app/[lang]/page.tsx")!.text;
    for (const name of ["TrackingForm", "HandoffStatus", "SearchHistory", "ScanReceiptDialog", "ShareButton"]) {
      expect(page, name).not.toContain(`<${name}`);
    }
  });

  it("opens new tabs only with rel=noopener noreferrer", () => {
    for (const { path, text } of files) {
      for (const match of text.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
        expect(match[0], path).toContain('rel="noopener noreferrer"');
      }
    }
  });

  it("never builds a URL containing a PRR", () => {
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/OFFICIAL_PORTAL_URL\s*\+|`\$\{OFFICIAL_PORTAL_URL\}|searchParams\.set\(\s*["']prr/i);
    }
  });
});
