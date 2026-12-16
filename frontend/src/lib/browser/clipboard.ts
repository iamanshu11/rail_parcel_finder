import type { ClipboardResult } from "@/types/tracking";

/**
 * Copies text with the asynchronous Clipboard API.
 *
 * Fails gracefully (returns "failed") when the API is missing, the page is not
 * a secure context, permission is denied, or the document lost focus. The
 * deprecated `document.execCommand("copy")` fallback is deliberately not used;
 * the UI always shows the PRR and a manual copy button instead.
 */
export async function copyText(
  text: string,
  clipboard: Pick<Clipboard, "writeText"> | undefined = typeof navigator !== "undefined"
    ? navigator.clipboard
    : undefined,
): Promise<ClipboardResult> {
  if (!clipboard || typeof clipboard.writeText !== "function") return "failed";
  try {
    await clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
