import { OFFICIAL_PORTAL_ORIGIN, OFFICIAL_PORTAL_URL } from "@/lib/constants/app";
import type { PortalOpenResult } from "@/types/tracking";

/**
 * True only for the exact official portal URL. Used as an allow-list so no
 * code path can open an arbitrary external destination (open-redirect guard).
 * Query strings and fragments are rejected: the portal documents no prefill
 * parameter, and a PRR must never be placed in a URL.
 */
export function isOfficialPortalUrl(candidate: string): boolean {
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return false;
  }
  return (
    url.origin === OFFICIAL_PORTAL_ORIGIN &&
    url.pathname === "/" &&
    url.search === "" &&
    url.hash === "" &&
    url.username === "" &&
    url.password === ""
  );
}

type WindowOpener = Pick<Window, "open">;

/**
 * Opens the official portal in a new tab.
 *
 * `window.open` with the `noopener` feature always returns null, which would
 * make popup blocking undetectable. Instead the tab is opened normally and its
 * `opener` reference is cut immediately, which gives the same protection
 * against reverse tabnabbing. The site-wide `Referrer-Policy: no-referrer`
 * header keeps the referrer from being sent (and our URLs never contain a PRR).
 */
export function openOfficialPortal(
  win: WindowOpener | undefined = typeof window !== "undefined" ? window : undefined,
): PortalOpenResult {
  if (!win || !isOfficialPortalUrl(OFFICIAL_PORTAL_URL)) return "blocked";
  let opened: Window | null = null;
  try {
    opened = win.open(OFFICIAL_PORTAL_URL, "_blank");
  } catch {
    return "blocked";
  }
  if (!opened) return "blocked";
  try {
    opened.opener = null;
  } catch {
    // Some browsers make `opener` read-only on cross-origin windows; the tab
    // is still open, so this is not a failure.
  }
  return "opened";
}
