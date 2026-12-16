import { describe, expect, it } from "vitest";
import { prrSchema, sanitizePrrInput, validatePrr, isValidPrr } from "@/lib/validation/prr.schema";

describe("validatePrr", () => {
  it("accepts exactly 10 numeric digits", () => {
    expect(validatePrr("1234567890")).toEqual({ success: true, value: "1234567890" });
  });

  it("rejects fewer than 10 digits", () => {
    expect(validatePrr("123456789")).toMatchObject({ success: false, code: "too_short" });
  });

  it("rejects more than 10 digits", () => {
    expect(validatePrr("12345678901")).toMatchObject({ success: false, code: "too_long" });
  });

  it("rejects alphabetic input", () => {
    expect(validatePrr("12345abcde")).toMatchObject({ success: false, code: "non_numeric" });
    expect(validatePrr("abcdefghij")).toMatchObject({ success: false, code: "non_numeric" });
  });

  it("rejects special characters", () => {
    for (const value of ["12345-6789", "1234 567890", "12345.6789", "<script>12", "１２３４５６７８９０"]) {
      expect(validatePrr(value)).toMatchObject({ success: false, code: "non_numeric" });
    }
  });

  it("rejects empty and whitespace-only input", () => {
    expect(validatePrr("")).toMatchObject({ success: false, code: "empty" });
    expect(validatePrr("   ")).toMatchObject({ success: false, code: "empty" });
  });

  it("rejects non-string input", () => {
    expect(validatePrr(undefined)).toMatchObject({ success: false, code: "empty" });
    expect(validatePrr(1234567890)).toMatchObject({ success: false, code: "empty" });
  });

  it("rejects an all-zero PRR", () => {
    expect(validatePrr("0000000000")).toMatchObject({ success: false, code: "all_zeros" });
  });

  it("accepts leading zeros when the PRR is not all zeros", () => {
    expect(validatePrr("0000000001")).toEqual({ success: true, value: "0000000001" });
    expect(validatePrr("0123456789")).toEqual({ success: true, value: "0123456789" });
  });

  it("trims surrounding whitespace", () => {
    expect(validatePrr("  1234567890 ")).toEqual({ success: true, value: "1234567890" });
  });

  it("gives a human-readable message for every failure", () => {
    const result = validatePrr("12");
    expect(result.success).toBe(false);
    if (!result.success) expect(result.message).toMatch(/10 digits/);
  });
});

describe("prrSchema (shared with a future backend)", () => {
  it("agrees with validatePrr", () => {
    for (const value of ["1234567890", "123", "0000000000", "12345abcde", "", "12345678901"]) {
      expect(prrSchema.safeParse(value).success).toBe(validatePrr(value).success);
    }
  });

  it("isValidPrr is a boolean guard", () => {
    expect(isValidPrr("1234567890")).toBe(true);
    expect(isValidPrr("123")).toBe(false);
  });
});

describe("sanitizePrrInput", () => {
  it("keeps digits and drops spaces and hyphens silently", () => {
    expect(sanitizePrrInput("12345 67890")).toEqual({ value: "1234567890", removedInvalid: false });
    expect(sanitizePrrInput("12345-67890")).toEqual({ value: "1234567890", removedInvalid: false });
  });

  it("drops other characters and reports it", () => {
    expect(sanitizePrrInput("12ab34")).toEqual({ value: "1234", removedInvalid: true });
  });

  it("never truncates an over-long value", () => {
    expect(sanitizePrrInput("123456789012").value).toHaveLength(12);
  });
});
