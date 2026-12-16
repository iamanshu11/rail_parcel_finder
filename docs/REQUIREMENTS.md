# Requirements

## Functional requirements

| ID | Requirement | Phase 1 status |
| --- | --- | --- |
| FR-01 | Accept a PRR; allow digits only; strip spaces and hyphens; remove and report other characters | Implemented |
| FR-02 | Validate exactly 10 digits, not all zeros; reject empty input; never truncate | Implemented |
| FR-03 | Validate as the user types (characters, over-length) and on submit (all rules) | Implemented |
| FR-04 | Submit with the button or the Enter key, without a page reload | Implemented |
| FR-05 | On a valid submit: copy the PRR, open the fixed official URL in a new tab, record history if enabled | Implemented |
| FR-06 | Explain the remaining steps on the official portal (paste PRR, answer CAPTCHA, Track Now) | Implemented |
| FR-07 | Fall back gracefully if the clipboard or popup is blocked (manual copy, safe link) | Implemented |
| FR-08 | Opt-in, on-device history: PRR + time, max 20, de-duplicated, track again, remove one, clear all | Implemented |
| FR-09 | Recover from corrupted or unavailable Local Storage | Implemented |
| FR-10 | Help/FAQ, About, Privacy, Disclaimer pages | Implemented |
| FR-11 | Light, dark and system themes | Implemented |
| FR-14 | Full Hindi interface with its own URLs; language picked from browser preference or switcher | Implemented (Phase 2) |
| FR-15 | Read PRR candidates from a receipt photo on the device; user confirms; never auto-submits | Implemented (Phase 2) |
| FR-16 | Share PRR and tracking steps via the device share sheet, with copy fallback | Implemented (Phase 2) |
| FR-12 | Display parcel booking details, status, timeline or train data | **Deferred**: blocked pending railway approval |
| FR-13 | Notifications on status change | **Deferred**: blocked pending railway approval |

## Non-functional requirements

| ID | Requirement | How it is met |
| --- | --- | --- |
| NFR-01 Security | No CAPTCHA bypass, scraping, undocumented endpoints or iframes | No network code; allow-listed URL; tests scan the source |
| NFR-02 Security | Strict CSP without `unsafe-inline`/`unsafe-eval` in production | Per-request nonce in `src/proxy.ts` (ADR-0002) |
| NFR-03 Privacy | No personal data collected; no PRR leaves the device except by the user's own paste | Usage analytics (Microsoft Clarity, production only) with every PRR area masked; no app cookies of our own; `Referrer-Policy: no-referrer` (ADR-0008) |
| NFR-04 Accessibility | WCAG 2.2 AA target | Semantic HTML, labels, live regions, focus styles, axe scans in light and dark |
| NFR-05 Responsiveness | Works at 360 px, 390 px, tablet, laptop, desktop | Playwright runs at 360/390 px and desktop; overflow asserted |
| NFR-06 Performance | Small client bundle | Server Components by default; client islands only for form, history, theme and menu |
| NFR-07 Maintainability | Strict TypeScript, no `any`, logic in `lib/`, UI in `components/` | Enforced by review, tsc and ESLint |

## Phase 1 scope

Frontend only. No backend, database, API service or server-side history. Usage analytics via Microsoft Clarity only (ADR-0008).

## Acceptance criteria (Phase 1)

- [x] An invalid PRR (empty, short, long, non-numeric, all zeros) cannot start a hand-off.
- [x] A valid PRR opens exactly `https://parcel.indianrail.gov.in/` (no query or fragment), with no opener reference and no referrer.
- [x] No request made by the app contains the PRR (Playwright network assertion).
- [x] History is saved only after opt-in, survives reloads, and can be removed or cleared.
- [x] Corrupted storage does not break the page.
- [x] Every page has one `h1`, a meta description, a canonical URL and Open Graph tags.
- [x] No console errors or CSP violations on any page.
- [x] Typecheck, lint, unit, component and e2e tests and the production build pass.
