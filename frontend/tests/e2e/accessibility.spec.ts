import AxeBuilder from "@axe-core/playwright";
import { test, expect, SAMPLE_PRR } from "./fixtures";

const PATHS = ["/en", "/en/help", "/en/about", "/en/privacy", "/en/disclaimer", "/hi", "/hi/help", "/hi/privacy"];
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const violations = async (builder: AxeBuilder) =>
  (await builder.withTags(WCAG_TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`);

for (const scheme of ["light", "dark"] as const) {
  test.describe(`axe WCAG 2.2 AA scan (${scheme})`, () => {
    // Scans run with reduced motion so entrance animations don't catch text
    // mid-fade (axe would measure the partly transparent colour).
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    for (const path of PATHS) {
      test(`${path} has no detectable violations`, async ({ page }) => {
        await page.goto(path);
        // Open every FAQ so collapsed content is checked too.
        await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
        expect(await violations(new AxeBuilder({ page }))).toEqual([]);
      });
    }

    test("hand-off result, history and error states have no detectable violations", async ({ page }) => {
      await page.goto("/en");
      await page.getByRole("checkbox", { name: /remember my searches/i }).check();
      await page.getByRole("textbox", { name: "PRR number" }).fill(SAMPLE_PRR);
      await Promise.all([page.waitForEvent("popup"), page.getByRole("button", { name: /track on official portal/i }).click()]);
      await page.getByRole("textbox", { name: "PRR number" }).fill("12");
      await page.getByRole("button", { name: /track on official portal/i }).click();
      expect(await violations(new AxeBuilder({ page }))).toEqual([]);
    });

    test("scanner dialog has no detectable violations", async ({ page }) => {
      await page.goto("/hi");
      await page.getByRole("button", { name: "रसीद स्कैन करें" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await violations(new AxeBuilder({ page }))).toEqual([]);
    });
  });
}
