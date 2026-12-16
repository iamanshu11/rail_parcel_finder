import { describe, expect, it } from "vitest";
import { extractPrrCandidates } from "@/lib/scan/prr-extract";

describe("extractPrrCandidates", () => {
  it("finds a plain 10-digit number", () => {
    expect(extractPrrCandidates("Ref 1234567890 paid")).toEqual([{ prr: "1234567890", kind: "unlabelled" }]);
  });

  it("joins digits split by spaces or hyphens", () => {
    expect(extractPrrCandidates("12345 67890").map((c) => c.prr)).toEqual(["1234567890"]);
    expect(extractPrrCandidates("1234-567-890").map((c) => c.prr)).toEqual(["1234567890"]);
  });

  it("ignores numbers that are too short, too long or all zeros", () => {
    expect(extractPrrCandidates("123456789")).toEqual([]);
    expect(extractPrrCandidates("12345678901")).toEqual([]);
    expect(extractPrrCandidates("0000000000")).toEqual([]);
    expect(extractPrrCandidates("Amount 450.00 Wt 12 kg")).toEqual([]);
  });

  it("does not cut a 10-digit window out of a longer number", () => {
    expect(extractPrrCandidates("999912345678909999")).toEqual([]);
  });

  it("ranks a number next to a PRR label first, including OCR variants", () => {
    const text = ["Station: NDLS", "Ref 5550001112", "P.R.R. No: 8123456789"].join("\n");
    expect(extractPrrCandidates(text)).toEqual([
      { prr: "8123456789", kind: "labelled" },
      { prr: "5550001112", kind: "unlabelled" },
    ]);
  });

  it("treats a number on the line after a PRR label as labelled", () => {
    expect(extractPrrCandidates("PRR NO\n4321098765")).toEqual([{ prr: "4321098765", kind: "labelled" }]);
  });

  it("flags likely phone numbers and puts them last", () => {
    const text = "Consignor Mob: 9876543210\nPRR 1234567890\nWaybill 2345678901";
    expect(extractPrrCandidates(text)).toEqual([
      { prr: "1234567890", kind: "labelled" },
      { prr: "2345678901", kind: "unlabelled" },
      { prr: "9876543210", kind: "possible-phone" },
    ]);
  });

  it("recognises Hindi phone labels", () => {
    expect(extractPrrCandidates("मोबाइल 9123456780")).toEqual([{ prr: "9123456780", kind: "possible-phone" }]);
  });

  it("removes duplicates, keeping the strongest label", () => {
    expect(extractPrrCandidates("1234567890\nPRR: 1234567890")).toEqual([{ prr: "1234567890", kind: "labelled" }]);
  });

  it("handles empty and noisy text", () => {
    expect(extractPrrCandidates("")).toEqual([]);
    expect(extractPrrCandidates("|||~~ \n\n ¶")).toEqual([]);
  });
});
