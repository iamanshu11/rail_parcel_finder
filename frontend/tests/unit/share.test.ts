import { describe, expect, it, vi } from "vitest";
import { buildSharePayload, sharePrr } from "@/lib/share/share-prr";
import { en } from "@/lib/i18n/dictionaries/en";
import { hi } from "@/lib/i18n/dictionaries/hi";

const PRR = "1234567890";

describe("buildSharePayload", () => {
  it("puts the PRR in the message and links only the fixed official portal", () => {
    const payload = buildSharePayload(PRR, en.ui.share);
    expect(payload.title).toContain(PRR);
    expect(payload.text).toContain(PRR);
    expect(payload.text).toContain("https://parcel.indianrail.gov.in/");
    // The PRR is never part of a URL.
    for (const url of payload.text.match(/https?:\/\/\S+/g) ?? []) expect(url).not.toContain(PRR);
    expect(payload.text).not.toMatch(/\{\w+\}/);
  });

  it("is translated", () => {
    expect(buildSharePayload(PRR, hi.ui.share).text).toMatch(/[ऀ-ॿ]/);
  });
});

describe("sharePrr", () => {
  const payload = buildSharePayload(PRR, en.ui.share);
  const clipboard = () => ({ writeText: vi.fn().mockResolvedValue(undefined) }) as unknown as Clipboard;

  it("uses the native share sheet when available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const nav = { share, canShare: () => true, clipboard: clipboard() };
    expect(await sharePrr(payload, nav)).toBe("shared");
    expect(share).toHaveBeenCalledWith({ title: payload.title, text: payload.text });
    expect(nav.clipboard.writeText).not.toHaveBeenCalled();
  });

  it("treats a dismissed share sheet as cancelled, without copying", async () => {
    const nav = { share: vi.fn().mockRejectedValue(new DOMException("x", "AbortError")), canShare: () => true, clipboard: clipboard() };
    expect(await sharePrr(payload, nav)).toBe("cancelled");
    expect(nav.clipboard.writeText).not.toHaveBeenCalled();
  });

  it("falls back to copying when sharing fails or is unsupported", async () => {
    const denied = { share: vi.fn().mockRejectedValue(new DOMException("x", "NotAllowedError")), canShare: () => true, clipboard: clipboard() };
    expect(await sharePrr(payload, denied)).toBe("copied");
    expect(denied.clipboard.writeText).toHaveBeenCalledWith(payload.text);

    const unsupported = { share: undefined, canShare: undefined, clipboard: clipboard() } as unknown as Navigator;
    expect(await sharePrr(payload, unsupported)).toBe("copied");

    const cannot = { share: vi.fn(), canShare: () => false, clipboard: clipboard() };
    expect(await sharePrr(payload, cannot)).toBe("copied");
    expect(cannot.share).not.toHaveBeenCalled();
  });

  it("reports failure when neither sharing nor copying works", async () => {
    const nav = { share: undefined, canShare: undefined, clipboard: { writeText: vi.fn().mockRejectedValue(new Error("no")) } } as unknown as Navigator;
    expect(await sharePrr(payload, nav)).toBe("failed");
  });
});
