# Contributing

## Ground rules

1. **No unauthorised railway integration.** Do not add scraping, portal automation, CAPTCHA solving or bypassing, iframes of the portal, calls to undocumented endpoints, or guessed deep links. See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md).
2. **No fabricated data.** Never show sample, guessed or invented tracking statuses as real. Test fixtures must be labelled synthetic and must not be importable by production code.
3. **Privacy.** No analytics, trackers, third-party scripts or fonts. Never put a PRR in a URL, a log or a third-party request.
4. **No secrets in the frontend.** Every `NEXT_PUBLIC_*` value is public.
5. **Don't silence checks.** Fix TypeScript, lint and test failures. Do not use `@ts-ignore`, `eslint-disable` or skipped tests to get a build through.

## Setup

```bash
cd frontend
npm ci
npx playwright install chromium   # first time only, for e2e tests
npm run dev
```

Requires Node.js 22.12 or newer. `npm run dev` and `npm run build` first copy the OCR engine into `public/ocr/` (git-ignored).

**Adding a dependency:** `npm install <pkg>` can drop Rolldown's platform bindings from `package-lock.json` (npm/cli#4828), and `tests/unit/lockfile.test.ts` will then fail. If it does, run `rm -rf node_modules package-lock.json && npm install` and commit the regenerated lockfile.

**Strings:** add every user-facing string to `src/lib/i18n/dictionaries/en.ts` **and** `hi.ts`. The parity test fails if a key or `{placeholder}` is missing.

## Before opening a pull request

```bash
npm run check       # typecheck + lint + unit/component tests + build
npm run test:e2e    # Playwright + axe, never contacts the railway portal
```

- Put business logic in `src/lib/` with unit tests, and keep components presentational.
- Use semantic HTML and check keyboard and screen-reader behaviour.
- Update the relevant document in `docs/` and add an ADR for any architectural decision.
- Read the Next.js 16 docs bundled in `frontend/node_modules/next/dist/docs` before using framework APIs (see `frontend/AGENTS.md`).
