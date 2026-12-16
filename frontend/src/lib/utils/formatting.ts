/**
 * Formats an ISO timestamp for the history list in the user's locale.
 * Only ever called in the browser (history is client-only), so the output
 * matches the user's own time zone. Returns an empty string for bad input.
 */
export function formatSearchDate(iso: string, locale?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

