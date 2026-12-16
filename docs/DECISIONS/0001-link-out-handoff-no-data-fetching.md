# ADR-0001: Link-out hand-off; no railway data fetching

- Status: Accepted
- Date: 2026-12-16

## Context

Users want to track a parcel by PRR. The only public source is the official portal, <https://parcel.indianrail.gov.in/>. It requires a CAPTCHA and a server session, and it publishes no API, deep link or terms that permit automated access. The only documented integration programme (Railway Board FM Circular 27/2026) is for onboarded Logistics Service Providers, not for this project. The CRIS website policy permits linking but forbids framing.

## Decision

Phase 1 is a hand-off assistant. It validates the PRR, copies it to the clipboard, and opens the fixed portal home page in a new tab. The user completes the CAPTCHA and lookup on the official site.

We will not scrape, automate, frame or proxy the portal, solve or bypass its CAPTCHA, call its internal endpoints, guess a deep-link format, or display any tracking data. There is no provider abstraction in the frontend yet, and no fake provider exists, so none can be enabled by mistake.

## Consequences

- Legal and operational risk stays low: no load on railway systems and no terms to breach.
- The user experience has one manual step (paste, then answer the CAPTCHA). The app cannot show a parcel's status.
- Real tracking needs written approval. The plan for it is in `docs/FUTURE_BACKEND_ARCHITECTURE.md` and the questions are in `docs/API_INTEGRATION.md`.
- Automated tests enforce the constraint: the source scan forbids network calls and internal endpoint names, and the e2e tests assert that no request carries the PRR.
