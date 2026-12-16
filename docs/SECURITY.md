# Security

Security baseline for Phase 1 (frontend only). Reporting instructions are in the root [SECURITY.md](../SECURITY.md).

## Threat model

| Threat | Severity | Mitigation in Phase 1 |
| --- | --- | --- |
| Automating the railway portal (CAPTCHA bypass, scraping, internal endpoints) | Critical | Not built. No network code. Tests fail if `fetch`, XHR, beacons or known internal endpoint names appear in `src/` |
| Open redirect / navigation to an untrusted site | High | One constant URL, `isOfficialPortalUrl` allow-list, `OfficialPortalLink` with fixed `href`; no URL is built from input |
| PRR leakage (URL, referrer, logs, analytics) | High | PRR never placed in a URL; `Referrer-Policy: no-referrer`; Clarity analytics masks all PRR areas (verified by decoding uploads); e2e test asserts no request contains the PRR |
| XSS | High | React escaping; no `dangerouslySetInnerHTML` except the constant theme script (test-enforced); strict nonce CSP; stored history re-validated |
| Reverse tabnabbing | Medium | `opener = null` after `window.open`; `rel="noopener noreferrer"` on links |
| Clickjacking | Medium | `frame-ancestors 'none'` and `X-Frame-Options: DENY` |
| Tampered or corrupted Local Storage | Medium | Zod re-validation, versioned key, unknown fields dropped, safe fallback to empty |
| Users mistaking the app for an official service | Medium | Independence statement in footer and pages; original branding; no railway logos |
| Supply chain | Medium | Few dependencies, exact pins for runtime libraries, lockfile, `npm audit`, Dependabot |
| Secret exposure | Low | No secrets exist; only `NEXT_PUBLIC_SITE_URL` is read (test-enforced) |
| Receipt photo leakage | High | OCR runs in the browser; engine self-hosted; no upload code; e2e asserts every request during a scan is a same-origin GET |
| Third-party code in the OCR engine | Medium | Pinned tesseract.js 7.0.0 from npm, served from our origin under a CSP that allows only same-origin scripts and WebAssembly (no JS eval, no network beyond self) |
| Wrong number picked from a receipt | Medium | Candidates shown for the user to choose; PRR-labelled first, phone numbers flagged; never auto-submitted |
| PRR leaked via sharing | Medium | PRR only in the message body handed to the OS share sheet; never in a URL (unit-tested) |

## Input validation

- `lib/validation/prr.schema.ts` is the single PRR rule set: digits only, length 10, not all zeros, whitespace trimmed. `prrSchema` (Zod) and `validatePrr` share one `classify` function, so they cannot disagree.
- Input sanitising strips spaces and hyphens, removes other characters and tells the user, and never truncates.
- Client validation is for user experience only. A future backend must re-validate with the same schema; the browser is not a security boundary.

## Browser storage

- Stored: `{ version: 1, entries: [{ prr, searchedAt }] }`, the history opt-in flag and the theme. Nothing else.
- Local Storage is **not** encrypted or isolated from scripts on the same origin. That is acceptable only because the data is minimal and the CSP blocks injected scripts. Users are told not to enable history on shared browsers.
- Every read is re-validated, and failures fall back to empty history. Storage errors (blocked, full) are caught, and the app continues in memory.

## External links

Only `OfficialPortalLink` renders external links: fixed `href`, `target="_blank"`, `rel="noopener noreferrer"`, plus screen-reader text saying it opens a new tab. A unit test fails if any `target="_blank"` anchor lacks the safe `rel`.

## Security headers

| Header | Value | Where |
| --- | --- | --- |
| Content-Security-Policy | `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; manifest-src 'self'; worker-src 'self'; upgrade-insecure-requests` | `src/proxy.ts` (per request) |
| Strict-Transport-Security | `max-age=63072000; includeSubDomains` (production only) | `next.config.ts` |
| X-Content-Type-Options | `nosniff` | `next.config.ts` |
| Referrer-Policy | `no-referrer` | `next.config.ts` |
| X-Frame-Options | `DENY` | `next.config.ts` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), clipboard-write=(self)` | `next.config.ts` |
| Cross-Origin-Resource-Policy | `same-origin` | `next.config.ts` |
| X-Powered-By | removed (`poweredByHeader: false`) | `next.config.ts` |
| CSP additions on production (Clarity) | `script-src … https://www.clarity.ms` (fallback only; `'strict-dynamic'` governs), `connect-src`/`img-src` add `https://*.clarity.ms https://c.bing.com` | `src/lib/security/headers.ts`, `src/lib/analytics/clarity.ts` |
| CSP for `/ocr/*` | `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'` + `Cache-Control: public, max-age=31536000, immutable` | `next.config.ts` (`buildOcrAssetHeaders`) |

`'wasm-unsafe-eval'` applies **only** to the OCR worker files and permits compiling WebAssembly, not evaluating JavaScript. Page CSP is unchanged. The language redirect in `src/proxy.ts` sets `Vary: Accept-Language` and no cookie.

Development relaxes `script-src` (`'unsafe-eval'`) and `style-src` (`'unsafe-inline'`), because React's dev tooling needs them. Production does not. HSTS `preload` is deliberately left out until the production domain is final.

## Dependency security

- Runtime dependencies: `next`, `react`, `react-dom`, `zod`, `tesseract.js` and `@tesseract.js-data/eng` (OCR, loaded only when scanning). Everything else is dev-only.
- Runtime and test-tool versions are pinned exactly; `package-lock.json` is committed; CI uses `npm ci`.
- `npm audit` reported **0 vulnerabilities** at the time of writing (16 Dec 2026).
- Dependabot opens weekly update PRs (`.github/dependabot.yml`). Upgrade one major dependency at a time, read its migration notes (Next.js ships docs in `node_modules/next/dist/docs`), and run `npm run check` and `npm run test:e2e` before merging.
- `tests/unit/lockfile.test.ts` fails if `package-lock.json` loses Rolldown's per-platform bindings. This happened after `npm install <pkg>` during Phase 2.
- npm sometimes omits Rolldown's native binding on macOS (npm/cli#4828). If Vitest reports "Cannot find native binding", delete `node_modules` and `package-lock.json`, run `npm install`, and confirm the lockfile lists `@rolldown/binding-*` entries for all platforms.

## Reporting vulnerabilities

See the root [SECURITY.md](../SECURITY.md).
