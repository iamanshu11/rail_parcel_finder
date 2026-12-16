import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { vercelProductionUrl } from "@/config/site";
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
  it("uses dangerouslySetInnerHTML only for the constant theme script in the root layout", () => {
    const users = files.filter((f) => f.text.includes("dangerouslySetInnerHTML")).map((f) => f.path);
    expect(users).toEqual(["app/[lang]/layout.tsx"]);
    const layout = files.find((f) => f.path === "app/[lang]/layout.tsx")!.text;
    expect(layout).toMatch(/dangerouslySetInnerHTML=\{\{ __html: THEME_INIT_SCRIPT \}\}/);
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
      expect(["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL", "NODE_ENV"]).toContain(name);
    }
  });

  it("only turns a plain Vercel hostname into a site URL", () => {
    expect(vercelProductionUrl("rail-parcel-finder.vercel.app")).toBe("https://rail-parcel-finder.vercel.app");
    expect(vercelProductionUrl(undefined)).toBeUndefined();
    expect(vercelProductionUrl("evil.com/path?x=1")).toBeUndefined();
    expect(vercelProductionUrl("https://x.vercel.app")).toBeUndefined();
  });

  it("includes no analytics or advertising SDKs", () => {
    for (const { path, text } of files) {
      expect(text, path).not.toMatch(/googletagmanager|google-analytics|gtag\(|@vercel\/analytics|posthog|mixpanel|segment\.com/i);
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
