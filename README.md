# rail_parcel_finder: Indian Railway Parcel Tracker

A fast, private, accessible helper for tracking Indian Railways parcels by their 10-digit **PRR** (Progressive Reference Record) number.

> **Independent project.** This is an independent parcel tracking assistance application. It is not affiliated with, endorsed by or operated by Indian Railways, CRIS or the Ministry of Railways.

## What it does

1. Checks that the PRR is a valid 10-digit number.
2. Copies it to the clipboard.
3. Opens the official portal, <https://parcel.indianrail.gov.in/>, in a new tab, where the user pastes the PRR and answers the portal's CAPTCHA.

It also keeps an optional, on-device list of recent searches and has help/FAQ, privacy and disclaimer pages.

### Added in Phase 2

- **English and Hindi:** every page is available at `/en/…` and `/hi/…`, and first visits follow the browser's language.
- **Receipt scanning:** take or choose a photo of the PWB/LT receipt and pick the PRR. The text is read **on the device** with a self-hosted OCR engine; the photo is never uploaded.
- **Share:** send the PRR and the steps to the receiver through the phone's share sheet (WhatsApp, SMS and so on), or copy the message on desktop.
- **Redesigned UI:** animated railway hero, ticket-style input with a digit progress rail, a hand-off timeline, and scroll reveals. All motion respects reduced-motion settings.

**It does not show parcel status.** No officially supported public PRR tracking API has been identified, and the project does not scrape, automate or bypass the official portal's CAPTCHA. Live tracking inside the app is **blocked pending written approval** from Indian Railways / CRIS. See [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md).

## Repository

| Path | Contents |
| --- | --- |
| [`frontend/`](frontend/) | Next.js 16 app, with its tests ([README](frontend/README.md)) |
| [`docs/`](docs/) | Overview, requirements, architecture, security, privacy, integration status, roadmap, testing, [ADRs](docs/DECISIONS/) |
| [`backend/`](backend/) | Reserved; not implemented ([design](docs/FUTURE_BACKEND_ARCHITECTURE.md)) |
| [`infrastructure/`](infrastructure/), [`scripts/`](scripts/) | Hosting notes; placeholders |

## Quick start

```bash
cd frontend
npm ci
npm run dev          # http://localhost:3000
npm run check        # typecheck, lint, tests, build
```

Requires Node.js 22.12 or newer.

## Documentation

- [Project overview](docs/PROJECT_OVERVIEW.md) · [Requirements](docs/REQUIREMENTS.md) · [Architecture](docs/ARCHITECTURE.md)
- [Security](docs/SECURITY.md) · [Privacy](docs/PRIVACY.md) · [Railway integration status](docs/API_INTEGRATION.md)
- [Future backend](docs/FUTURE_BACKEND_ARCHITECTURE.md) · [Roadmap](docs/DEVELOPMENT_ROADMAP.md) · [Testing](docs/TESTING_STRATEGY.md)

## Contributing, security and licence

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Licensed under [MIT](LICENSE). The licence was chosen as a default; the owner should confirm it.
