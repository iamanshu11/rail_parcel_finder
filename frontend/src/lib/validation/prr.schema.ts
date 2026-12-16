import { z } from "zod";
import { PRR_LENGTH } from "@/lib/constants/app";
import type {
  Prr,
  PrrValidationErrorCode,
  PrrValidationResult,
} from "@/types/tracking";

/**
 * PRR format rules, confirmed against the official portal's own client-side
 * check (10 digits, not zero). There is NO documented checksum or embedded
 * station code, so a format-valid PRR is not proof that a parcel exists.
 */
export const PRR_MESSAGES: Record<PrrValidationErrorCode, string> = {
  empty: "Enter your 10-digit PRR number.",
  non_numeric: "A PRR number contains digits (0–9) only.",
  too_short: `A PRR number has exactly ${PRR_LENGTH} digits. This one is too short.`,
  too_long: `A PRR number has exactly ${PRR_LENGTH} digits. This one is too long.`,
  all_zeros: "A PRR number cannot be all zeros.",
};

const DIGITS_ONLY = /^\d+$/;
const ALL_ZEROS = /^0+$/;

function classify(value: string): PrrValidationErrorCode | null {
  if (value.length === 0) return "empty";
  if (!DIGITS_ONLY.test(value)) return "non_numeric";
  if (value.length < PRR_LENGTH) return "too_short";
  if (value.length > PRR_LENGTH) return "too_long";
  if (ALL_ZEROS.test(value)) return "all_zeros";
  return null;
}

/**
 * Zod schema for a PRR. Surrounding whitespace is trimmed; every other
 * character must be a digit. Reusable by a future backend as the same rule.
 */
export const prrSchema = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    const code = classify(value);
    if (code) ctx.addIssue({ code: "custom", message: PRR_MESSAGES[code] });
  })
  .transform((value) => value as Prr);

/**
 * Validates a PRR and returns a typed error code for the UI. Uses the same
 * `classify` rule as `prrSchema`, so the two can never disagree.
 */
export function validatePrr(input: unknown): PrrValidationResult {
  if (typeof input !== "string") {
    return { success: false, code: "empty", message: PRR_MESSAGES.empty };
  }
  const value = input.trim();
  const code = classify(value);
  if (code) return { success: false, code, message: PRR_MESSAGES[code] };
  return { success: true, value: value as Prr };
}

export function isValidPrr(input: unknown): input is Prr {
  return validatePrr(input).success;
}

/**
 * Normalises typed or pasted input for the PRR field: removes whitespace and
 * hyphens (common when copying from a receipt) and drops any other non-digit.
 * Reports whether characters other than whitespace/hyphens were removed so the
 * UI can tell the user instead of silently changing what they typed.
 *
 * Input is never truncated: silently dropping an 11th digit could turn a
 * mistyped number into a different, wrong PRR.
 */
export function sanitizePrrInput(raw: string): { value: string; removedInvalid: boolean } {
  const withoutSeparators = raw.replace(/[\s-]/g, "");
  const value = withoutSeparators.replace(/\D/g, "");
  return { value, removedInvalid: value.length !== withoutSeparators.length };
}
