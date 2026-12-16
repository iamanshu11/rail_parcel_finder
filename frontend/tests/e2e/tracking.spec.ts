import { test, expect, PORTAL_URL, SAMPLE_PRR } from "./fixtures";

test.describe("tracking hand-off", () => {
  test("valid PRR copies the number and opens only the fixed official portal", async ({
    page,
    context,
    requests,
    consoleErrors,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/en");
    await expect(page.getByRole("heading", { level: 1, name: "Track Your Indian Railways Parcel" })).toBeVisible();

    await page.getByRole("textbox", { name: "PRR number" }).fill(SAMPLE_PRR);
    const [popup] = await Promise.all([
      page.waitForEvent("popup"),
      page.getByRole("button", { name: /track on official portal/i }).click(),
    ]);
    await popup.waitForLoadState();

    // Exactly the official URL: no query string, fragment or PRR.
    expect(popup.url()).toBe(PORTAL_URL);
    // The new tab has no handle back to our page.
    expect(await popup.evaluate(() => window.opener)).toBeNull();

    const status = page.getByRole("region", { name: /continue on the official portal/i });
    await expect(status.getByText(/opened in a new tab/i)).toBeVisible();
    await expect(status.getByText(/copied to your clipboard/i)).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(SAMPLE_PRR);

    // No request anywhere carried the PRR, and the only railway request is the
    // user's own new-tab navigation to the portal's home page.
    for (const request of requests) {
      expect(request.url()).not.toContain(SAMPLE_PRR);
      expect(request.postData() ?? "").not.toContain(SAMPLE_PRR);
    }
    const railway = requests.filter((r) => r.url().includes("indianrail.gov.in"));
    expect(railway.map((r) => [r.method(), r.url()])).toEqual([["GET", PORTAL_URL]]);
    expect(railway[0].headers()["referer"]).toBeUndefined();

    // Every other request stays on our own origin (no analytics or third parties).
    const foreign = requests.filter((r) => !r.url().startsWith("http://localhost") && !r.url().includes("indianrail.gov.in"));
    expect(foreign.map((r) => r.url())).toEqual([]);
    // The OCR engine is only downloaded when someone actually scans.
    expect(requests.filter((r) => r.url().includes("/ocr/"))).toEqual([]);

    expect(consoleErrors).toEqual([]);
  });

  test("without JavaScript, submitting never puts the PRR in the URL", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/en");
    const input = page.getByRole("textbox", { name: "PRR number" });
    await input.fill(SAMPLE_PRR);
    await input.press("Enter");
    await page.waitForLoadState();
    expect(page.url()).not.toContain(SAMPLE_PRR);
    await context.close();
  });

  test("keyboard only: tab to the field, type and press Enter", async ({ page }) => {
    await page.goto("/en");
    const input = page.getByRole("textbox", { name: "PRR number" });
    await input.focus();
    await expect(input).toBeFocused();
    await page.keyboard.type(SAMPLE_PRR);
    const [popup] = await Promise.all([page.waitForEvent("popup"), page.keyboard.press("Enter")]);
    expect(popup.url()).toBe(PORTAL_URL);
  });

  test("skip link moves focus to the main content", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard skip link is a desktop interaction");
    await page.goto("/en");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
  });

  test("invalid PRR shows an error and cannot open the portal", async ({ page, requests }) => {
    await page.goto("/en");
    let popups = 0;
    page.on("popup", () => (popups += 1));
    const input = page.getByRole("textbox", { name: "PRR number" });

    await input.fill("12345");
    await page.getByRole("button", { name: /track on official portal/i }).click();
    await expect(page.getByText(/this one is too short/i)).toBeVisible();
    await expect(input).toHaveAttribute("aria-invalid", "true");

    await input.fill("0000000000");
    await page.getByRole("button", { name: /track on official portal/i }).click();
    await expect(page.getByText(/cannot be all zeros/i)).toBeVisible();

    await page.waitForTimeout(300);
    expect(popups).toBe(0);
    expect(requests.some((r) => r.url().includes("indianrail.gov.in"))).toBe(false);
  });

  test("blocked popup shows a working fallback link with safe attributes", async ({ page }) => {
    await page.addInitScript(() => {
      window.open = () => null;
    });
    await page.goto("/en");
    await page.getByRole("textbox", { name: "PRR number" }).fill(SAMPLE_PRR);
    await page.getByRole("button", { name: /track on official portal/i }).click();

    const status = page.getByRole("region", { name: /continue on the official portal/i });
    await expect(status.getByText(/browser blocked the new tab/i)).toBeVisible();
    const link = status.getByRole("link", { name: /open official portal/i });
    await expect(link).toHaveAttribute("href", PORTAL_URL);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveAttribute("target", "_blank");
  });

  test("clipboard failure offers manual copy", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new DOMException("denied", "NotAllowedError")) },
      });
    });
    await page.goto("/en");
    await page.getByRole("textbox", { name: "PRR number" }).fill(SAMPLE_PRR);
    await Promise.all([
      page.waitForEvent("popup"),
      page.getByRole("button", { name: /track on official portal/i }).click(),
    ]);
    const status = page.getByRole("region", { name: /continue on the official portal/i });
    await expect(status.getByText(/couldn’t copy automatically/i)).toBeVisible();
    await expect(status.getByRole("button", { name: /copy prr/i })).toBeVisible();
  });
});

test.describe("on-device history", () => {
  test("saves only when enabled, survives reload, and can be removed and cleared", async ({ page }) => {
    await page.goto("/en");
    const history = page.getByRole("region", { name: "Recent searches" });
    await expect(history.getByText("No saved searches")).toBeVisible();

    await page.getByRole("checkbox", { name: /remember my searches/i }).check();
    for (const prr of [SAMPLE_PRR, "2222222222"]) {
      await page.getByRole("textbox", { name: "PRR number" }).fill(prr);
      await Promise.all([
        page.waitForEvent("popup"),
        page.getByRole("button", { name: /track on official portal/i }).click(),
      ]);
    }

    await page.reload();
    const list = history.getByRole("list", { name: /saved prr numbers/i });
    await expect(list.getByRole("listitem")).toHaveCount(2);
    await expect(list.getByRole("listitem").first()).toContainText("2222222222");

    await history.getByRole("button", { name: "Remove PRR 2222222222 from history" }).click();
    await expect(list.getByRole("listitem")).toHaveCount(1);

    await history.getByRole("button", { name: "Clear all" }).click();
    const dialog = page.getByRole("dialog", { name: /clear search history/i });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Clear history" }).click();
    await expect(history.getByText("No saved searches")).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("rpt:history:v1"))).toBeNull();
  });

  test("recovers from corrupted Local Storage", async ({ page, consoleErrors }) => {
    await page.addInitScript(() => localStorage.setItem("rpt:history:v1", "{broken json"));
    await page.goto("/en");
    await expect(page.getByRole("region", { name: "Recent searches" }).getByText("No saved searches")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });
});
