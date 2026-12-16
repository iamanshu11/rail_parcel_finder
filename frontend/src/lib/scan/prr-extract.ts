import { isValidPrr } from "@/lib/validation/prr.schema";

export type PrrCandidateKind = "labelled" | "possible-phone" | "unlabelled";

export interface PrrCandidate {
  prr: string;
  kind: PrrCandidateKind;
}

/** "PRR", "P.R.R.", "PRR No" … OCR often adds dots or spaces between letters. */
const PRR_LABEL = /\bP\s*\.?\s*R\s*\.?\s*R\b/i;
/** Labels that usually precede a phone number on a receipt. */
const PHONE_LABEL = /\b(mob(ile)?|ph(one)?|tel|contact|cell|whatsapp)\b|मो\.?|मोबाइल|फ़ोन|फोन/i;

/**
 * A run of digits that may be split by single spaces or hyphens
 * ("12345 67890", "1234-567-890"). Lookarounds stop it from starting or ending
 * inside a longer number.
 */
const DIGIT_GROUP = /(?<![\d])\d(?:[ \-]?\d){7,13}(?![\d])/g;

/**
 * Finds 10-digit numbers in OCR text that could be a PRR.
 *
 * The format check is the only certainty: receipts also carry phone numbers,
 * amounts and other references, so every candidate is shown to the user to
 * confirm. Ordering puts numbers printed next to a "PRR" label first and
 * likely phone numbers last. Nothing is ever submitted automatically.
 */
export function extractPrrCandidates(text: string): PrrCandidate[] {
  const lines = text.split(/\r?\n/);
  const found = new Map<string, { kind: PrrCandidateKind; order: number }>();
  let order = 0;

  lines.forEach((line, index) => {
    const context = `${lines[index - 1] ?? ""}\n${line}`;
    for (const match of line.matchAll(DIGIT_GROUP)) {
      const digits = match[0].replace(/[ \-]/g, "");
      if (digits.length !== 10 || !isValidPrr(digits)) continue;

      const before = line.slice(0, match.index ?? 0);
      const previous = lines[index - 1] ?? "";
      // A label on the line above counts only when that line is just the label
      // (e.g. "PRR NO" above the number), not another labelled number.
      const labelAbove = PRR_LABEL.test(previous) && !/\d{4,}/.test(previous);
      const kind: PrrCandidateKind = PRR_LABEL.test(before) || labelAbove
        ? "labelled"
        : PHONE_LABEL.test(before) || (PHONE_LABEL.test(context) && /^[6-9]/.test(digits))
          ? "possible-phone"
          : "unlabelled";

      const existing = found.get(digits);
      if (!existing || rank(kind) < rank(existing.kind)) found.set(digits, { kind, order: existing?.order ?? order++ });
    }
  });

  return [...found.entries()]
    .sort(([, a], [, b]) => rank(a.kind) - rank(b.kind) || a.order - b.order)
    .map(([prr, { kind }]) => ({ prr, kind }));
}

function rank(kind: PrrCandidateKind): number {
  return kind === "labelled" ? 0 : kind === "unlabelled" ? 1 : 2;
}
