import { OFFICIAL_PORTAL_URL } from "@/lib/constants/app";
import { copyText } from "@/lib/browser/clipboard";
import { format } from "@/lib/i18n/format";

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

export interface ShareStrings {
  title: string;
  message: string;
}

export interface SharePayload {
  title: string;
  text: string;
}

/**
 * Builds the share text. The PRR goes only into the message body that the
 * user hands to an app of their choice; it is never placed in a URL.
 */
export function buildSharePayload(prr: string, strings: ShareStrings): SharePayload {
  return {
    title: format(strings.title, { prr }),
    text: format(strings.message, { prr, portal: OFFICIAL_PORTAL_URL }),
  };
}

type ShareNavigator = Pick<Navigator, "share" | "canShare" | "clipboard">;

/**
 * Opens the device's share sheet (WhatsApp, SMS, email…). Where the Web Share
 * API is missing (most desktop browsers), copies the message instead. The
 * message goes from the user's device to the app they pick; it never passes
 * through our servers.
 */
export async function sharePrr(payload: SharePayload, nav: ShareNavigator = navigator): Promise<ShareResult> {
  const data: ShareData = { title: payload.title, text: payload.text };
  if (typeof nav.share === "function" && (typeof nav.canShare !== "function" || nav.canShare(data))) {
    try {
      await nav.share(data);
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // NotAllowedError etc.: fall back to copying.
    }
  }
  return (await copyText(payload.text, nav.clipboard)) === "copied" ? "copied" : "failed";
}
