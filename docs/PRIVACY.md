# Privacy (engineering reference)

The user-facing policy is the `/privacy` page (`frontend/src/app/privacy/page.tsx`). This document records the engineering facts behind it. Keep the two consistent.

## Data collected

| Data | Where it lives | Sent anywhere? |
| --- | --- | --- |
| PRR while typing | React state in the browser | No |
| PRR history (opt-in): `prr`, `searchedAt` | Local Storage `rpt:history:v1` | No |
| History opt-in flag | Local Storage `rpt:history-enabled:v1` | No |
| Theme preference | Local Storage `rpt:theme:v1` | No |
| Receipt photo (when scanning) | Memory only (`blob:` preview), released when the scanner closes | No: recognised on the device |
| OCR model cache | IndexedDB (tesseract.js), after the first scan | No |
| Share message | Handed to the OS share sheet or clipboard by the user | Only to the app the user picks |
| Server access logs (IP, time, path, user agent) | Hosting provider | Standard; paths never contain a PRR |

Never collected: names, phone numbers, addresses, ID documents, payment data, parcel contents or any parcel status.

There is no advertising, no third-party font or image, and no server-side history.

## Usage analytics: Microsoft Clarity (since 16 Dec 2026)

- **What:** Microsoft Clarity records page interactions (clicks, scrolls, page views, a session replay) and sets cookies (`_clck`, `_clsk` on our domain; `CLID`, `MUID` and others on clarity.ms / bing.com). Data is processed by Microsoft. Project id: `ztythvsve2`.
- **Where:** production deployment only (`VERCEL_ENV=production`). Local runs, tests and preview deployments load nothing.
- **PRR protection:** the tracking workspace (PRR input, hand-off steps, history, share) and every dialog (including the receipt scanner and its photo preview) carry `data-clarity-mask`. We verified on 16 Dec 2026 that a typed and submitted test PRR does not appear in Clarity's decoded uploads. The PRR is never in a URL.
- **Consent:** loaded for every visitor without a consent prompt, by the owner's decision. Disclosed in the footer and on the privacy page. **Review this against the DPDP Act 2023 rules and Clarity's terms before wider promotion**; an opt-in banner can be added if needed.

## Local history behaviour

- **Off by default.** It is enabled only by the "Remember my searches on this device" checkbox.
- Up to 20 entries, newest first. Re-tracking a PRR moves it to the top (no duplicates).
- Tracking again from history re-runs the same hand-off (copy and open the official portal).
- Other open tabs stay in sync through the `storage` event.

## Receipt scanning

- Off unless the user opens the scanner and picks a photo. The engine is downloaded from our own site only at that point.
- Recognition happens in a Web Worker on the device. No upload code exists, and the e2e test asserts that all requests during a scan are same-origin GETs for engine files.
- Only 10-digit numbers are offered, and nothing is used until the user picks one. Other text on the receipt (names, phone numbers) is discarded with the recognised text.

## Language

The language is chosen from the browser's `Accept-Language` header on the first visit, or from the URL. No cookie is set.

## Data minimisation

- Only the PRR and a timestamp are stored. Unknown fields are dropped when stored data is read.
- The PRR is never placed in our URLs, so it cannot appear in server logs, browser history entries for our site, or referrers.
- `Referrer-Policy: no-referrer` means the official portal does not learn which page sent the user.

## Data deletion

- Remove one entry (trash button) or all entries ("Clear all", confirmed in a dialog).
- Turning off history stops new entries. Existing entries stay until removed, and the UI says so.
- Clearing site data in the browser removes everything.

## External portal hand-off

The user's PRR reaches Indian Railways only when the user pastes it into the official portal. What that site processes is governed by its own policies. We make no claims about its data handling.

## Legal context (not legal advice)

India's Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025 (notified 14 Nov 2025, phased in over 18 months) apply to digital personal data. Phase 1 holds no personal data on any server. A backend that stores PRRs with IP addresses, push tokens or accounts would need a consent notice, retention limits and breach procedures. Review this with counsel before Milestone 3 or 4.
