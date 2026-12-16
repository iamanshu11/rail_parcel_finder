import { describe, expect, it } from "vitest";
import { isThemePreference, resolveTheme, THEME_INIT_SCRIPT } from "@/lib/theme/theme";
import { formatSearchDate } from "@/lib/utils/formatting";
import { en } from "@/lib/i18n/dictionaries/en";
import { siteConfig } from "@/config/site";

describe("theme", () => {
  it("resolves system preference against the OS setting", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("accepts only known preferences", () => {
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("blue")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });

  it("the inline theme script contains no closing script tag or HTML", () => {
    expect(THEME_INIT_SCRIPT).not.toMatch(/<\/?script|</i);
  });
});

describe("formatSearchDate", () => {
  it("formats valid ISO timestamps", () => {
    expect(formatSearchDate("2026-12-01T10:00:00.000Z", "en-IN")).toMatch(/2026/);
  });

  it("returns an empty string for invalid input", () => {
    expect(formatSearchDate("not a date")).toBe("");
  });
});

describe("site config", () => {
  it("states independence from Indian Railways", () => {
    expect(en.ui.common.independenceStatement).toBe(
      "This is an independent parcel tracking assistance application. It is not affiliated with, endorsed by or operated by Indian Railways, CRIS or the Ministry of Railways.",
    );
  });

  it("falls back to a safe default site URL", () => {
    expect(["http:", "https:"]).toContain(siteConfig.url.protocol);
  });
});
