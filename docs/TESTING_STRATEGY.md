# Testing strategy

| Layer | Tool | Location | Runs against |
| --- | --- | --- | --- |
| Unit | Vitest 5 | `frontend/tests/unit/` | `src/lib/*`, headers, source-code guarantees |
| Component | Vitest + React Testing Library + user-event (jsdom) | `frontend/tests/components/` | Client components with mocked `window.open`, clipboard, `fetch` |
| End-to-end | Playwright (Chromium; desktop, 360 px, 390 px) | `frontend/tests/e2e/` | Production build (`next build && next start`) |
| Accessibility | axe-core via `@axe-core/playwright` | `frontend/tests/e2e/accessibility.spec.ts` | WCAG 2.0/2.1/2.2 A and AA rules, light and dark |

One tool per job: Vitest for unit and component tests (no Jest), Playwright for browsers.

## Rules

- E2E tests **never contact the railway portal**. `tests/e2e/fixtures.ts` intercepts `https://parcel.indianrail.gov.in/**` and serves a local stub.
- The sample PRR `1234567890` is synthetic and never treated as a real consignment.
- No fake tracking responses exist anywhere, because there is nothing to fake in Phase 1.
- Tests assert behaviour users rely on (roles, names, visible text), not implementation details.

## Coverage map (required cases)

- **PRR validation:** 10 digits, shorter, longer, alphabetic, special characters, empty, all zeros, leading zeros (`prr.schema.test.ts`).
- **History:** add, prevent duplicates, reuse, remove, clear, limit 20, malformed storage, storage unavailable (`tracking-history.test.ts`, `TrackingWorkspace.test.tsx`, `tracking.spec.ts`).
- **Hand-off:** fixed URL opened, clipboard success and failure, popup blocked, invalid PRR blocked, no request to undocumented endpoints and none carrying the PRR (`official-portal.test.ts`, `handoff.test.ts`, `TrackingWorkspace.test.tsx`, `tracking.spec.ts`).
- **UI:** 360/390 px without horizontal overflow, keyboard submit and skip link, validation, theme switching and persistence, mobile and desktop navigation, error states, empty history (`site.spec.ts`, `Layout.test.tsx`).
- **Hindi / i18n:** locale negotiation, path switching, dictionary key/placeholder parity, Devanagari coverage (`i18n.test.ts`); Hindi UI, redirects, `<html lang>`, hreflang, no cookie (`ScanAndShare.test.tsx`, `site.spec.ts`).
- **Receipt scanning:** candidate extraction incl. split digits, labels, phone flags, duplicates (`prr-extract.test.ts`); dialog flow with a mocked engine (`ScanAndShare.test.tsx`); **real on-device OCR** on a synthetic receipt, same-origin-only requests, no auto-submit (`scan-share.spec.ts`); OCR asset version pin and CSP (`ocr-assets.test.ts`, `site.spec.ts`).
- **Network isolation:** an automatic fixture (`tests/e2e/fixtures.ts`) answers the railway domain with a local stub and blocks every other external request in every test, so no test can reach the real portal or the internet. CI runners outside India can't reach the real portal, and tests that opened it used to hang.
- **No-JS safety:** with JavaScript disabled, submitting the form never puts the PRR in the URL (the input has no `name`).
- **Sharing:** share sheet, cancel, copy fallback, PRR never in a URL (`share.test.ts`, `scan-share.spec.ts`).
- **Security:** allow-list rejects untrusted destinations, safe link attributes, analytics limited to Clarity, production-only and masked, Clarity origins in the CSP only when on, no secret env reads, no unsafe HTML, strict CSP and headers (`security.test.ts`, `site.spec.ts`).

## Commands

```bash
cd frontend
npm run typecheck
npm run lint
npm test             # unit + component
npm run test:e2e     # builds, starts on :3200, runs Playwright
npm run check        # typecheck + lint + test + build
```

First run of e2e on a new machine: `npx playwright install chromium`.

## Not covered by automation

- Real screen readers (manual pass recommended).
- WebKit / Firefox (only Chromium is installed; add projects in `playwright.config.ts` when needed).
- The real portal's behaviour after hand-off. This is out of scope by design.
- OCR accuracy on real, photographed railway receipts (only a synthetic image is tested). Field-test with real receipts before launch.
- Hindi translation quality (needs a native-speaker review).

Current totals (16 Dec 2026): 150 unit/component tests; 156 Playwright tests across three viewports (149 run, 7 viewport-specific skips). Axe scans run with reduced motion so entrance animations don't skew contrast measurement.
