# Architecture

## Repository structure

```text
rail_parcel_finder/            (the "railway-parcel-tracker" monorepo)
├── frontend/                  Next.js app, independently runnable and deployable
├── backend/                   Reserved for the authorised integration phase (README only)
├── docs/                      Product, architecture, security and decision records
│   └── DECISIONS/             Architecture Decision Records (ADRs)
├── infrastructure/            Deployment notes (no infrastructure code yet)
├── scripts/                   Repository scripts (none yet)
├── .github/                   CI workflow and Dependabot configuration
├── README.md, SECURITY.md, CONTRIBUTING.md, LICENSE
```

The repository root is the monorepo root. There is no extra `railway-parcel-tracker/` folder level, because the Git repository itself plays that role.

## Frontend architecture

| Layer | Location | Responsibility |
| --- | --- | --- |
| Routes | `src/app/[lang]/` | Pages and the root layout, per language (`/en`, `/hi`). Server Components. Sitemap, robots, manifest, OG image and icon stay at `src/app/`. |
| Proxy | `src/proxy.ts` | Redirects locale-less paths by `Accept-Language`; generates the per-request CSP nonce. |
| Components | `src/components/{layout,tracking,history,scan,home,i18n,common}` | Presentation. Client Components only where the browser is needed. |
| Hooks | `src/hooks/` | React bindings for stores (`useTrackingHistory`, `useTheme`, `useClipboard`). |
| Domain logic | `src/lib/` | Validation, hand-off, storage, theme, security headers, i18n, OCR and PRR extraction, sharing. Framework-free and unit-tested. |
| OCR engine | `public/ocr/<version>/` (generated) | Self-hosted tesseract.js worker, WebAssembly core and English model, copied by `scripts/copy-ocr-assets.mjs`. |
| Types / config | `src/types/`, `src/config/` | Shared types; public site config. |

### Component boundaries

- Server Components: layout, header shell, footer, all page bodies, FAQ (`<details>`, no JS), instructions.
- Client islands: `TrackingWorkspace` (form, hand-off result, history, scanner), `ThemeToggle`, `LanguageSwitcher`, `Navigation` (active link), `MobileNavigation`, `Modal`, `ShareButton`, `ScanReceiptDialog`.
- Strings: server components read the full dictionary (`getDictionary(locale)`); client components get the `ui` section from `I18nProvider` ([ADR-0005](DECISIONS/0005-hindi-and-locale-routing.md)).
- UI components contain no business rules. `TrackingWorkspace` only wires `lib/tracking/handoff.ts` and `lib/storage/history-store.ts` to the UI.

## Data flow (Phase 1)

```mermaid
sequenceDiagram
  actor U as User
  participant F as TrackingForm
  participant H as lib/tracking/handoff
  participant C as Clipboard API
  participant S as history-store (Local Storage)
  participant P as parcel.indianrail.gov.in (new tab)
  U->>F: types PRR, submits
  F->>F: validatePrr (Zod rules)
  alt invalid
    F-->>U: inline error, nothing else happens
  else valid
    F->>H: startOfficialHandoff(prr)
    H->>C: writeText(prr) (started first, inside user gesture)
    H->>P: window.open(fixed URL, "_blank"); opener = null
    H->>S: add(prr) only if history enabled
    H-->>U: result panel: opened/blocked, copied/failed, next steps
    U->>P: pastes PRR, answers CAPTCHA, Track Now
  end
```

No step sends the PRR over the network. The railway site is reached only by the user's own new-tab navigation to its home page.

### Receipt scanning (Phase 2)

```mermaid
sequenceDiagram
  actor U as User
  participant D as ScanReceiptDialog
  participant O as lib/scan/ocr (lazy import)
  participant W as OCR worker (/ocr/<version>, same origin)
  participant X as lib/scan/prr-extract
  U->>D: takes or chooses a photo
  D->>O: recognizeReceipt(file)
  O->>O: downscale + greyscale on a canvas
  O->>W: recognise (engine and model fetched from our origin once, cached)
  W-->>O: text
  O-->>D: text
  D->>X: extractPrrCandidates(text)
  X-->>D: 10-digit candidates, PRR-labelled first, phones flagged
  U->>D: picks one
  D-->>U: fills the PRR field (never submits)
```

The photo stays in memory as a `blob:` URL for the preview and is revoked when the dialog closes. Details: [ADR-0006](DECISIONS/0006-on-device-receipt-scanning.md).

### Sharing

`ShareButton` builds a translated message (PRR, fixed portal URL, steps) and hands it to `navigator.share`, or copies it. See [ADR-0007](DECISIONS/0007-sharing-via-web-share.md).

## External portal hand-off

- Destination: the constant `OFFICIAL_PORTAL_URL` in `lib/constants/app.ts`. It is checked by `isOfficialPortalUrl` (exact origin, path `/`, no query, fragment or credentials).
- `window.open(url, "_blank")`, then `opener = null`. The `noopener` feature is not used because it makes popup blocking undetectable; cutting `opener` gives the same tabnabbing protection.
- `Referrer-Policy: no-referrer` site-wide.
- No deep link or prefill parameter, because the portal documents none.
- Links use the `OfficialPortalLink` component only, which has a fixed `href` and `rel="noopener noreferrer"`.

## Rendering and caching

Pages render dynamically on each request, because a nonce-based CSP requires it. `cacheComponents` and `partialPrefetching` are disabled (ADR-0002). Static assets under `/_next/static` remain immutable and CDN-cacheable. The pages are small and do no data fetching, so server cost is low.

## Future backend integration strategy

The frontend has a single seam for data: today `startOfficialHandoff`, and in future a `trackingClient` calling `GET /api/v1/track/:prr` on the backend. The backend chooses a `TrackingProvider`. The frontend keeps the hand-off path as the fallback when the backend reports the official link mode. Details are in [FUTURE_BACKEND_ARCHITECTURE.md](FUTURE_BACKEND_ARCHITECTURE.md).

## Decision records

- [ADR-0001](DECISIONS/0001-link-out-handoff-no-data-fetching.md): link-out hand-off, no data fetching
- [ADR-0002](DECISIONS/0002-strict-csp-with-nonces.md): strict CSP with per-request nonces
- [ADR-0003](DECISIONS/0003-opt-in-local-history.md): opt-in, on-device history
- [ADR-0004](DECISIONS/0004-tooling-choices.md): tooling choices
- [ADR-0005](DECISIONS/0005-hindi-and-locale-routing.md): Hindi and locale routing
- [ADR-0006](DECISIONS/0006-on-device-receipt-scanning.md): on-device receipt scanning
- [ADR-0007](DECISIONS/0007-sharing-via-web-share.md): sharing via the device share sheet
