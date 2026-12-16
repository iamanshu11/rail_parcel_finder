import type { Browser } from "@playwright/test";
import { test, expect, SAMPLE_PRR } from "./fixtures";

/**
 * Renders a synthetic receipt (not a real railway document: invented layout
 * and numbers) and returns a PNG of it, used as the "photo" to scan.
 */
async function syntheticReceiptPhoto(browser: Browser): Promise<Buffer> {
  const page = await browser.newPage({ viewport: { width: 640, height: 460 } });
  await page.setContent(`
    <body style="margin:0;background:#fff;font-family:Arial, sans-serif;color:#111">
      <div style="padding:36px 44px;font-size:30px;line-height:1.6">
        <div style="font-weight:bold;font-size:34px">PARCEL RECEIPT (TEST)</div>
        <div>From: SAMPLE STATION</div>
        <div>Mobile: 9876543210</div>
        <div>PRR No: ${SAMPLE_PRR}</div>
        <div>Weight: 12 kg</div>
      </div>
    </body>`);
  const png = await page.screenshot();
  await page.close();
  return png;
}

test.describe("receipt scanning (real on-device OCR)", () => {
  test.skip(({ isMobile }) => isMobile, "one viewport is enough for the slow OCR run");
  test.setTimeout(120_000);

  test("reads the PRR from a photo on the device and fills the field without submitting", async ({
    page,
    browser,
    requests,
    consoleErrors,
  }) => {
    const photo = await syntheticReceiptPhoto(browser);
    await page.goto("/en");
    let popups = 0;
    page.on("popup", () => (popups += 1));

    await page.getByRole("button", { name: "Scan receipt" }).click();
    const dialog = page.getByRole("dialog", { name: "Scan your receipt" });
    await expect(dialog).toBeVisible();
    await dialog.locator('input[type="file"]:not([capture])').setInputFiles({ name: "receipt.png", mimeType: "image/png", buffer: photo });

    const pick = dialog.getByRole("button", { name: new RegExp(`^Use ${SAMPLE_PRR}`) });
    await expect(pick).toBeVisible({ timeout: 90_000 });
    await expect(pick).toContainText("Next to “PRR”");
    await expect(dialog.getByRole("button", { name: /^Use 9876543210/ })).toContainText("May be a phone number");

    await pick.click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("textbox", { name: "PRR number" })).toHaveValue(SAMPLE_PRR);
    await expect(page.getByRole("textbox", { name: "PRR number" })).toBeFocused();
    expect(popups).toBe(0);

    // Engine files came from this site; nothing went anywhere else; the photo
    // was never sent in any request.
    const ocr = requests.filter((r) => r.url().includes("/ocr/"));
    expect(ocr.length).toBeGreaterThan(0);
    for (const request of requests) {
      expect(new URL(request.url()).origin, request.url()).toBe(new URL(page.url()).origin);
      expect(request.method(), request.url()).toBe("GET");
    }
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("sharing", () => {
  test("hands the PRR and steps to the device share sheet", async ({ page }) => {
    await page.addInitScript(() => {
      const shared: ShareData[] = [];
      Object.assign(window, { __shared: shared });
      Object.defineProperty(navigator, "share", { configurable: true, value: async (data: ShareData) => void shared.push(data) });
      Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
    });
    await page.goto("/hi");
    await page.getByRole("textbox", { name: "PRR नंबर" }).fill(SAMPLE_PRR);
    await Promise.all([page.waitForEvent("popup"), page.getByRole("button", { name: "आधिकारिक पोर्टल पर ट्रैक करें" }).click()]);
    const panel = page.getByRole("region", { name: "आधिकारिक पोर्टल पर आगे बढ़ें" });
    await panel.getByRole("button", { name: "शेयर करें" }).click();
    await expect(panel.getByText("शेयर हो गया।")).toBeVisible();

    const shared = await page.evaluate(() => (window as unknown as { __shared: ShareData[] }).__shared);
    expect(shared).toHaveLength(1);
    expect(shared[0]!.text).toContain(SAMPLE_PRR);
    expect(shared[0]!.text).toContain("https://parcel.indianrail.gov.in/");
    expect(shared[0]!.text).toMatch(/[ऀ-ॿ]/);
  });

  test("copies the message where sharing isn't supported", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    });
    await page.goto("/en");
    await page.getByRole("checkbox", { name: /remember my searches/i }).check();
    await page.getByRole("textbox", { name: "PRR number" }).fill(SAMPLE_PRR);
    await Promise.all([page.waitForEvent("popup"), page.getByRole("button", { name: /track on official portal/i }).click()]);

    // Share from the history list this time.
    await page.getByRole("region", { name: "Recent searches" }).getByRole("button", { name: `Share PRR ${SAMPLE_PRR}` }).click();
    await expect(page.getByText("Share message copied. Paste it into any app.")).toBeVisible();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain(`PRR: ${SAMPLE_PRR}`);
  });
});
