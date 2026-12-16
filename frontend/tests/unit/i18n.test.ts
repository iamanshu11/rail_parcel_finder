import { describe, expect, it } from "vitest";
import {
  HTML_LANG,
  LOCALES,
  hasLocale,
  localePath,
  negotiateLocale,
  stripLocale,
  switchLocalePath,
} from "@/lib/i18n/config";
import { format, tokenize } from "@/lib/i18n/format";
import { en } from "@/lib/i18n/dictionaries/en";
import { hi } from "@/lib/i18n/dictionaries/hi";

describe("locale negotiation", () => {
  it.each([
    [null, "en"],
    ["", "en"],
    ["hi-IN,hi;q=0.9,en;q=0.8", "hi"],
    ["en-IN,en;q=0.9,hi;q=0.8", "en"],
    ["en;q=0.5,hi;q=0.9", "hi"],
    ["ta-IN,ta;q=0.9", "en"],
    ["fr,hi;q=0.3", "hi"],
    ["hi;q=0", "en"],
    ["*", "en"],
    ["garbage;;;q=abc", "en"],
  ])("%s → %s", (header, expected) => {
    expect(negotiateLocale(header)).toBe(expected);
  });
});

describe("locale paths", () => {
  it("prefixes routes", () => {
    expect(localePath("hi", "/")).toBe("/hi");
    expect(localePath("en", "/help")).toBe("/en/help");
  });

  it("switches the locale of a path, keeping the route", () => {
    expect(switchLocalePath("/en/help", "hi")).toBe("/hi/help");
    expect(switchLocalePath("/hi", "en")).toBe("/en");
    expect(switchLocalePath("/en/", "hi")).toBe("/hi");
    expect(switchLocalePath("/about", "hi")).toBe("/hi/about");
    expect(switchLocalePath("/", "hi")).toBe("/hi");
  });

  it("strips the locale", () => {
    expect(stripLocale("/hi/help")).toBe("/help");
    expect(stripLocale("/en")).toBe("/");
    expect(stripLocale("/help")).toBe("/help");
  });

  it("recognises only supported locales", () => {
    expect(hasLocale("en")).toBe(true);
    expect(hasLocale("hi")).toBe(true);
    expect(hasLocale("fr")).toBe(false);
    expect(hasLocale("EN")).toBe(false);
    for (const locale of LOCALES) expect(HTML_LANG[locale]).toMatch(/^[a-z]{2}-IN$/);
  });
});

describe("format and tokenize", () => {
  it("fills placeholders and leaves unknown ones visible", () => {
    expect(format("{count}/{total} digits", { count: 3, total: 10 })).toBe("3/10 digits");
    expect(format("Hi {name}", {})).toBe("Hi {name}");
  });

  it("splits bold runs and slots without interpreting HTML", () => {
    expect(tokenize("Use **Copy PRR** or {link}. <b>x</b>")).toEqual([
      { type: "text", value: "Use " },
      { type: "bold", value: "Copy PRR" },
      { type: "text", value: " or " },
      { type: "slot", name: "link" },
      { type: "text", value: ". <b>x</b>" },
    ]);
  });
});

/** Every leaf path in an object, e.g. "ui.form.label" or "faq.0.answer.1". */
function leaves(value: unknown, prefix = ""): Map<string, unknown> {
  const out = new Map<string, unknown>();
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      for (const [path, leaf] of leaves(child, prefix ? `${prefix}.${key}` : key)) out.set(path, leaf);
    }
  } else out.set(prefix, value);
  return out;
}

const placeholders = (text: unknown) => (typeof text === "string" ? [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort() : []);

describe("dictionaries", () => {
  const enLeaves = leaves(en);
  const hiLeaves = leaves(hi);

  it("Hindi has exactly the same keys and list lengths as English", () => {
    expect([...hiLeaves.keys()].sort()).toEqual([...enLeaves.keys()].sort());
  });

  it("has no empty strings", () => {
    for (const [path, value] of [...enLeaves, ...hiLeaves]) {
      if (typeof value === "string") expect(value.trim(), path).not.toBe("");
    }
  });

  it("uses the same placeholders in both languages", () => {
    for (const [path, value] of enLeaves) expect(placeholders(hiLeaves.get(path)), path).toEqual(placeholders(value));
  });

  it("is actually translated (Hindi UI strings contain Devanagari)", () => {
    const ui = [...leaves(hi.ui)].filter(([, v]) => typeof v === "string") as [string, string][];
    const translated = ui.filter(([, v]) => /[ऀ-ॿ]/.test(v));
    // Allow a few strings that are English by design (e.g. numbers-only).
    expect(translated.length / ui.length).toBeGreaterThan(0.9);
  });

  it("keeps FAQ ids aligned across languages", () => {
    expect(hi.faq.map((f) => f.id)).toEqual(en.faq.map((f) => f.id));
  });
});
