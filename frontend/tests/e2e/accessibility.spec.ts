import AxeBuilder from "@axe-core/playwright";
import { test, expect, SAMPLE_PRR } from "./fixtures";

const PATHS = ["/", "/help", "/about", "/privacy", "/disclaimer"];
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`axe WCAG 2.2 AA scan (${scheme})`, () => {
    test.use({ colorScheme: scheme });

    for (const path of PATHS) {
      test(`${path} has no detectable violations`, async ({ page }) => {
        await page.goto(path);
        // Open every FAQ so collapsed content is checked too.
        await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      });
    }

    test("hand-off result and history states have no detectable violations", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("checkbox", { name: /remember my searches/i }).check();
      await page.getByRole("textbox", { name: "PRR number" }).fill(SAMPLE_PRR);
      await Promise.all([
        page.waitForEvent("popup"),
        page.getByRole("button", { name: /track on official portal/i }).click(),
      ]);
      await page.getByRole("textbox", { name: "PRR number" }).fill("12");
      await page.getByRole("button", { name: /track on official portal/i }).click();
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });
  });
}
