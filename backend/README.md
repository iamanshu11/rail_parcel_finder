# Backend (not implemented)

This folder is reserved. **Phase 1 has no backend**, and none is needed while the app only hands users off to the official portal.

A backend will be built only when authorised access to official railway parcel data exists. The design (Express + TypeScript, `TrackingProvider` abstraction, cache, PostgreSQL, rate limiting) is in [`docs/FUTURE_BACKEND_ARCHITECTURE.md`](../docs/FUTURE_BACKEND_ARCHITECTURE.md). The approval prerequisites are in [`docs/API_INTEGRATION.md`](../docs/API_INTEGRATION.md).

Do not add scrapers, portal automation, CAPTCHA handling or calls to undocumented railway endpoints here. See [ADR-0001](../docs/DECISIONS/0001-link-out-handoff-no-data-fetching.md).
