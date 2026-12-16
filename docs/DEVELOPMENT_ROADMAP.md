# Development roadmap

| Milestone | Scope | Status | Gate to start |
| --- | --- | --- | --- |
| 1. MVP | Link-out hand-off, PRR validation, on-device history, help/legal pages, themes, security headers, tests | **Implemented** | None |
| 2. Backend foundation | Express + TypeScript skeleton, `TrackingProvider` interface, `OfficialLinkProvider`, validation, rate limiting, error handling, logging, health endpoint | Planned | Decide whether a backend is useful before data access (optional) |
| 3. Authorised integration | `AuthorisedRailwayProvider`, normalisation, cache per agreed TTLs, snapshots in PostgreSQL | **Blocked pending railway approval** | Written approval from CRIS / Railway Board with documented interface and terms |
| 4. Tracking events and notifications | Status, timeline and train information UI; opt-in web-push notifications | **Blocked pending railway approval** | Milestone 3 complete; terms allow status checks or pushes; DPDP review |
| 5. Scale and monitoring | Redis, multi-instance deployment, dashboards, alerting, load tests within provider quotas | Planned | Milestone 3 traffic justifies it |

## Milestone 1 (done): follow-ups

- Choose the production domain; set `NEXT_PUBLIC_SITE_URL`; enable HTTPS; consider HSTS `preload` afterwards.
- Confirm the project licence (an MIT licence was added as a placeholder; see the root README).
- Run a manual screen-reader pass (VoiceOver and NVDA). Automated axe scans pass, but do not replace this.
- Send the data-access request to CRIS / the Railway Board (questions in [API_INTEGRATION.md](API_INTEGRATION.md)).

## Milestone 2 notes

A backend is not required while the app only links out. Build it early only to prepare Milestone 3, and keep `OfficialLinkProvider` as the default.
