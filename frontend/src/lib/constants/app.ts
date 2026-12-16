/**
 * Application-wide constants.
 *
 * The official portal URL is the ONLY external destination this app may send
 * users to for tracking. It is a fixed value: never build it from user input
 * and never append the PRR or any other query parameter to it. The research
 * report found no documented deep-link or prefill parameter for the portal.
 */
export const OFFICIAL_PORTAL_URL = "https://parcel.indianrail.gov.in/" as const;

/** Origin used to allow-list external navigation to the official portal. */
export const OFFICIAL_PORTAL_ORIGIN = "https://parcel.indianrail.gov.in" as const;

/** A PRR (Progressive Reference Record) number is exactly 10 digits. */
export const PRR_LENGTH = 10;

/** Maximum number of PRRs kept in the on-device history. */
export const HISTORY_LIMIT = 20;

/**
 * Local Storage keys. Versioned so a future format change can migrate or
 * discard old data safely.
 */
export const STORAGE_KEYS = {
  history: "rpt:history:v1",
  historyEnabled: "rpt:history-enabled:v1",
  theme: "rpt:theme:v1",
} as const;
