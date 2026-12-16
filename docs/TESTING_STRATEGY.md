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
- **Security:** allow-list rejects untrusted destinations, safe link attributes, no analytics, no secret env reads, no unsafe HTML, strict CSP and headers (`security.test.ts`, `site.spec.ts`).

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
