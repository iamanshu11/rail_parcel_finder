# Future backend architecture (not implemented)

> Status: **design only**. Nothing in this document is built. Implementation is blocked until written approval for official railway data access exists ([API_INTEGRATION.md](API_INTEGRATION.md)).

## Overview

```mermaid
flowchart TD
  U[User] --> FE[Next.js frontend]
  FE -->|GET /api/v1/track/:prr| API[Node.js / Express API]
  API --> MW[Validation · rate limit · error handler · request ID]
  MW --> TS[Tracking service]
  TS --> CACHE[(Cache: in-process LRU, Redis when multi-instance)]
  TS --> PI{{TrackingProvider interface}}
  PI --> OLP[OfficialLinkProvider: returns the hand-off URL only]
  PI -.->|only after written approval| ARP[AuthorisedRailwayProvider]
  ARP --> CRIS[CRIS / PMS approved API]
  CRIS --> NORM[Normalised response]
  NORM --> TS
  TS --> DB[(PostgreSQL via Prisma: snapshots, events, metrics)]
  TS --> FE
```

`OfficialLinkProvider` is a link-out mechanism. It never fetches railway data.

## Backend modules

| Module | Responsibility |
| --- | --- |
| Request validation | Zod. Reuse the PRR rule from `frontend/src/lib/validation/prr.schema.ts` (move to a shared package). |
| Tracking controller | HTTP mapping: 200, 400 bad format, 404 unknown, 429 limited, 503 provider unavailable. |
| Tracking service | Cache lookup, request de-duplication (single-flight), provider call, normalisation, snapshot storage. |
| Provider adapters | One per data source behind `TrackingProvider`. |
| Cache management | TTLs come from the provider agreement, stored in configuration. |
| Rate limiting | Per IP, per PRR and global; Redis-backed once there is more than one instance. |
| Centralised error handling | Typed error codes; never return upstream text or stack traces. |
| Structured logging | JSON logs with request IDs; PRR stored as an HMAC or last 4 digits only. |
| Monitoring | Latency, cache hit rate, provider errors, 429 counts, alerting. |
| Provider health checks | `getProviderHealth()` feeds a readiness endpoint and the circuit breaker. |
| Notification service | Behind a feature flag; enabled only if the provider allows status checks or pushes. |
| Database access | Prisma, subject to a separate schema and migration review. |
| Audit events | Admin and configuration changes. |
| Authentication | Only if genuinely required (for example notification subscriptions). |

## Provider abstraction (conceptual)

```text
TrackingProvider
  getTrackingDetails(prr)  -> details the provider is permitted to return
  getTrackingEvents(prr)   -> events the provider is permitted to return
  getProviderHealth()      -> up / degraded / down, with latency
  capabilities             -> fields, events, polling allowed, cache TTL permitted
```

The final method signatures and return types **must be designed against the authorised provider's documentation**. No railway response schema is defined in advance. There is deliberately no fake provider that could be enabled in production. Test fixtures, when needed, live under `backend/tests/fixtures/`, are labelled `SYNTHETIC`, and are not importable from production code.

## Data flow

1. The frontend validates the PRR and calls the backend.
2. The backend re-validates (the browser is not a security boundary), applies rate limits and checks the cache.
3. On a cache miss, concurrent identical requests share one provider call.
4. The provider response is normalised. Personal fields are dropped before storage or response.
5. The response carries `source`, `fetchedAt` and `stale` flags. The UI always shows when data was fetched.
6. If the provider fails, the backend serves the last snapshot marked stale, or the official hand-off.

## Cache strategy

- Cache only what the provider's written terms allow, for as long as they allow.
- Proposed starting TTLs, for negotiation only: in transit 10 to 15 minutes, delivered 24 hours, not found 5 minutes.
- No pre-fetching and no polling of PRRs nobody asked for.
- Redis only when two or more instances need shared limits and caching.

## Database strategy

Store consignment data only, never people:

| Entity | Key fields | Retention (proposed) |
| --- | --- | --- |
| `data_source` | name, type, permitted TTL, polling allowed, agreement reference | Permanent |
| `tracking_snapshot` | prr_hmac, prr_last4, source, status code, station code, fetched_at | 30 days after delivery / 90 days after last fetch |
| `tracking_event` | snapshot, event type, station code, event time, train number | Same as snapshot |
| `notification_subscription` | prr_hmac, channel, encrypted endpoint, consent version | Until delivery, unsubscribe or 30 days |
| `request_metric` | minute bucket, route, status, cache hit, latency | 30 days, aggregated |

Never store sender or receiver names, phone numbers, addresses, ID proof, OTPs, payment data, declared contents or value, or raw upstream payloads.

## Security requirements

- Provider credentials only on the backend (secret manager); never in `NEXT_PUBLIC_*`.
- SSRF protection: the provider base URL is fixed in configuration; user input is only a validated parameter.
- Outbound timeouts (5 to 8 s), at most one retry with jitter on network errors only, and a circuit breaker.
- CORS limited to the frontend origin; helmet-style headers; dependency scanning; PRR hashing in logs.
- DPDP Act 2023 / Rules 2025: consent notice, retention limits and a breach procedure before storing anything linkable to a person.

## Scaling strategy

- Stateless API instances behind a load balancer; horizontal scaling.
- Shared cache and distributed rate limiting (Redis) once there are multiple instances.
- Connection pooling for PostgreSQL.
- Provider-level quotas enforced centrally; the provider's limit, not our servers, will be the ceiling.
- Monitoring and alerting on provider error rate and latency.
