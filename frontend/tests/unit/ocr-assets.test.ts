import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OCR_ASSET_BASE, OCR_ENGINE_VERSION, ocrAssetUrls } from "@/lib/scan/ocr-assets";
import { buildOcrAssetHeaders } from "@/lib/security/headers";

describe("OCR assets", () => {
  it("match the installed tesseract.js version (scripts/copy-ocr-assets.mjs uses it)", () => {
    const pkg = JSON.parse(readFileSync(join(__dirname, "..", "..", "node_modules", "tesseract.js", "package.json"), "utf8"));
    expect(OCR_ENGINE_VERSION).toBe(pkg.version);
  });

  it("are served from this site only, never a CDN", () => {
    const urls = ocrAssetUrls("https://example.test");
    for (const url of Object.values(urls)) {
      expect(new URL(url).origin).toBe("https://example.test");
      expect(new URL(url).pathname.startsWith(`${OCR_ASSET_BASE}/`)).toBe(true);
    }
  });

  it("run under their own restrictive policy without JavaScript eval", () => {
    const csp = buildOcrAssetHeaders().find((h) => h.key === "Content-Security-Policy")!.value;
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("'wasm-unsafe-eval'");
    expect(csp).not.toMatch(/'unsafe-eval'|'unsafe-inline'|https?:/);
  });
});
