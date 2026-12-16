import { test, expect, PORTAL_URL } from "./fixtures";

const PAGES = [
  { path: "/en", h1: "Track Your Indian Railways Parcel", lang: "en-IN" },
  { path: "/en/help", h1: "Help & frequently asked questions", lang: "en-IN" },
  { path: "/en/about", h1: "About Indian Railway Parcel Tracker", lang: "en-IN" },
  { path: "/en/privacy", h1: "Privacy", lang: "en-IN" },
  { path: "/en/disclaimer", h1: "Disclaimer", lang: "en-IN" },
  { path: "/hi", h1: "अपना भारतीय रेल पार्सल ट्रैक करें", lang: "hi-IN" },
  { path: "/hi/help", h1: "सहायता और अक्सर पूछे जाने वाले प्रश्न", lang: "hi-IN" },
  { path: "/hi/about", h1: "भारतीय रेल पार्सल ट्रैकर के बारे में", lang: "hi-IN" },
  { path: "/hi/privacy", h1: "गोपनीयता", lang: "hi-IN" },
  { path: "/hi/disclaimer", h1: "अस्वीकरण", lang: "hi-IN" },
];

test.describe("pages", () => {
  for (const { path, h1, lang } of PAGES) {
    test(`${path} renders with one h1, metadata, no overflow and no console errors`, async ({ page, consoleErrors }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page).toHaveTitle(/Parcel Tracker|पार्सल ट्रैकर/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="hi"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      // Every external link goes to the official portal with safe attributes.
      for (const link of await page.locator('a[href^="http"]').all()) {
        await expect(link).toHaveAttribute("href", PORTAL_URL);
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
        await expect(link).toHaveAttribute("target", "_blank");
      }

      await expect(page.getByText(/not affiliated with, endorsed by or operated by Indian Railways|से संबद्ध नहीं है/).first()).toBeVisible();
      expect(consoleErrors).toEqual([]);
    });
  }

  test("unknown routes show the localised 404 page", async ({ page }) => {
    let response = await page.goto("/en/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();

    response = await page.goto("/hi/kuch-nahi");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "पेज नहीं मिला" })).toBeVisible();
  });
});

test.describe("language routing", () => {
  test("a path without a language goes to English by default", async ({ page }) => {
    await page.goto("/help");
    await expect(page).toHaveURL(/\/en\/help$/);
  });

  test("Hindi-preferring browsers land on Hindi", async ({ browser }) => {
    const context = await browser.newContext({ locale: "hi-IN" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/hi$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "hi-IN");
    await context.close();
  });

  test("the switcher keeps the page and sets no cookie", async ({ page, context, isMobile }) => {
    await page.goto("/en/privacy");
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("link", { name: /Switch to हिन्दी/ }).click();
    await expect(page).toHaveURL(/\/hi\/privacy$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("गोपनीयता");
    expect(await context.cookies()).toEqual([]);
  });
});

test.describe("security headers", () => {
  test("pages send a strict nonce CSP and hardening headers", async ({ request }) => {
    const first = await request.get("/en");
    const second = await request.get("/en");
    const csp = first.headers()["content-security-policy"];
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("connect-src 'self'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
    expect(second.headers()["content-security-policy"]).not.toBe(csp);

    const headers = first.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("no-referrer");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
    expect(headers["set-cookie"]).toBeUndefined();
  });

  test("the OCR engine is self-hosted under its own restrictive policy", async ({ request }) => {
    const worker = await request.get("/ocr/7.0.0/worker.min.js");
    expect(worker.status()).toBe(200);
    expect(worker.headers()["content-security-policy"]).toBe(
      "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'",
    );
    expect(worker.headers()["cache-control"]).toContain("immutable");
    expect((await request.get("/ocr/7.0.0/lang/eng.traineddata.gz")).status()).toBe(200);
  });

  test("robots.txt and sitemap.xml list both languages", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/en/help", "/hi/help", "/en/privacy", "/hi/disclaimer"]) expect(sitemap).toContain(path);
    expect(sitemap).toContain('hreflang="hi"');
  });
});

test.describe("theme", () => {
  test("switching to dark persists across reloads", async ({ page, isMobile }) => {
    await page.goto("/en");
    if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("button", { name: "Use dark theme" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("follows the system dark preference by default", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    const page = await context.newPage();
    await page.goto("/en");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await context.close();
  });
});

test.describe("navigation", () => {
  test("mobile menu opens, navigates and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto("/en");
    const toggle = page.getByRole("button", { name: "Menu" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Help & FAQ" }).click();
    await expect(page).toHaveURL(/\/en\/help$/);
    await expect(page.getByRole("navigation", { name: "Mobile" })).toBeHidden();
  });

  test("desktop navigation marks the current page", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop only");
    await page.goto("/hi/about");
    await expect(page.getByRole("navigation", { name: "मुख्य" }).getByRole("link", { name: "परिचय" })).toHaveAttribute("aria-current", "page");
  });
});

test.describe("analytics", () => {
  test("Clarity is off outside production, and PRR areas are masked", async ({ page, requests }) => {
    await page.goto("/en");
    await expect(page.locator('script[src*="clarity.ms"]')).toHaveCount(0);
    expect(requests.filter((r) => r.url().includes("clarity"))).toEqual([]);
    await expect(page.locator("[data-clarity-mask]").filter({ has: page.getByRole("textbox", { name: "PRR number" }) })).toHaveCount(1);
    await page.getByRole("button", { name: "Scan receipt" }).click();
    await expect(page.getByRole("dialog")).toHaveAttribute("data-clarity-mask", "true");
  });
});
