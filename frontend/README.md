# Frontend: Indian Railway Parcel Tracker

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Zod 4.

The app validates a 10-digit PRR, copies it, and opens the official portal (<https://parcel.indianrail.gov.in/>) in a new tab. It fetches **no** railway data. See [ADR-0001](../docs/DECISIONS/0001-link-out-handoff-no-data-fetching.md).

## Commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exact locked dependencies |
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next.js config) |
| `npm test` | Vitest unit + component tests |
| `npm run test:e2e` | Build, serve on :3200, Playwright + axe (Chromium; desktop, 360 px, 390 px) |
| `npm run check` | typecheck + lint + test + build |

First e2e run: `npx playwright install chromium`. E2E tests intercept every request to the railway domain, so they never contact the real portal.

## Environment

Copy `.env.example` to `.env.local` if needed. The only variable is `NEXT_PUBLIC_SITE_URL` (public; it sets canonical URLs, sitemap and robots). No secrets exist or belong here.

## Layout

```text
src/
  app/          routes, metadata, sitemap, robots, manifest, OG image
  proxy.ts      per-request CSP nonce (Next 16 "proxy", formerly middleware)
  components/   layout/, tracking/, history/, common/
  hooks/        useTrackingHistory, useTheme, useClipboard
  lib/          validation, tracking hand-off, storage, theme, security, content
  config/ types/
tests/
  unit/ components/ e2e/
```

Business rules live in `src/lib/` and are unit-tested; components only render.

## Things to know

- **Strict CSP with nonces** means pages render per request and cannot be statically exported ([ADR-0002](../docs/DECISIONS/0002-strict-csp-with-nonces.md)).
- **The only external URL** is `OFFICIAL_PORTAL_URL` in `src/lib/constants/app.ts`. Render it with `OfficialPortalLink`; never build URLs from user input. `tests/unit/security.test.ts` enforces this.
- **Next.js 16 differs from older versions.** Read `node_modules/next/dist/docs` before using framework APIs (see `AGENTS.md`).
- If Vitest fails with "Cannot find native binding", npm skipped Rolldown's platform package (npm/cli#4828). Delete `node_modules` and `package-lock.json`, then run `npm install`.
