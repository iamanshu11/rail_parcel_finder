import { copyText } from "@/lib/browser/clipboard";
import { openOfficialPortal } from "@/lib/tracking/official-portal";
import { validatePrr } from "@/lib/validation/prr.schema";
import type {
  ClipboardResult,
  HandoffResult,
  PortalOpenResult,
  Prr,
  PrrValidationResult,
} from "@/types/tracking";

/**
 * The Phase 1 "tracking" journey: a legitimate hand-off to the official
 * portal. Nothing here contacts any railway system. The user completes the
 * lookup, including the official CAPTCHA, on parcel.indianrail.gov.in.
 */
export interface HandoffDependencies {
  copy: (text: string) => Promise<ClipboardResult>;
  openPortal: () => PortalOpenResult;
  saveToHistory: (prr: Prr) => boolean;
}

export const browserHandoffDependencies = (
  saveToHistory: (prr: Prr) => boolean,
): HandoffDependencies => ({
  copy: (text) => copyText(text),
  openPortal: () => openOfficialPortal(),
  saveToHistory,
});

export type HandoffOutcome =
  | { ok: true; result: HandoffResult }
  | { ok: false; validation: Extract<PrrValidationResult, { success: false }> };

/**
 * Validates, then copies the PRR, opens the official portal and records the
 * search. Must be called synchronously from a user gesture (click or submit):
 * browsers only allow popups and clipboard writes during user activation.
 * The clipboard write is started before the new tab steals focus, and the
 * tab is opened before any `await`, so neither loses the gesture.
 */
export async function startOfficialHandoff(
  input: string,
  deps: HandoffDependencies,
): Promise<HandoffOutcome> {
  const validation = validatePrr(input);
  if (!validation.success) return { ok: false, validation };

  const prr = validation.value;
  const copying = deps.copy(prr);
  const portal = deps.openPortal();
  const savedToHistory = deps.saveToHistory(prr);
  const clipboard = await copying;

  return { ok: true, result: { prr, portal, clipboard, savedToHistory } };
}
