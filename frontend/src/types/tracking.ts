/** A PRR number that has passed format validation (10 digits, not all zeros). */
export type Prr = string & { readonly __brand: "Prr" };

export type PrrValidationErrorCode =
  | "empty"
  | "non_numeric"
  | "too_short"
  | "too_long"
  | "all_zeros";

export type PrrValidationResult =
  | { success: true; value: Prr }
  | { success: false; code: PrrValidationErrorCode; message: string };

/** One locally stored search. Holds no personal data, only the PRR and time. */
export interface HistoryEntry {
  prr: Prr;
  /** ISO 8601 timestamp of the most recent search for this PRR. */
  searchedAt: string;
}

export type PortalOpenResult = "opened" | "blocked";
export type ClipboardResult = "copied" | "failed";

export interface HandoffResult {
  prr: Prr;
  portal: PortalOpenResult;
  clipboard: ClipboardResult;
  savedToHistory: boolean;
}
