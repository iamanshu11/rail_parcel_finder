# Railway data integration: status and rules

## Current status: no authorised API access

As of 16 Dec 2026, no publicly available, officially supported, free API for PRR parcel tracking has been identified. This app therefore fetches **no** railway data.

Findings from the research report (*Indian Railways parcel tracking (PRR): technical research report*, 16 Dec 2026):

- The public tracking form on <https://parcel.indianrail.gov.in/> requires an arithmetic CAPTCHA and a server session (`PMSID` cookie, plus a load-balancer/WAF cookie). No login is needed.
- Its form endpoint is an internal action, not a documented API. Its response format was **not** observed: no PRR was submitted during research.
- The portal sends `X-Frame-Options: SAMEORIGIN`, and the CRIS website policy says pages must not be framed. Linking needs no prior permission according to the CRIS hyperlinking policy.
- Railway Board Freight Marketing Circular No. 27 of 2026 (26 Oct 2026) describes API integration only for authorised **Logistics Service Providers** on the Rail Parcel App. Onboarding goes through the Virtual Aggregation Platform on the FBD portal and involves a Rs 10,000 + GST fee and a Rs 20 lakh security deposit. That arrangement is for logistics operators and **does not apply to this project**.
- CRIS runs an API gateway ("Pravah") for approved tenants. Its published Phase I groups (PRS, NTES, FOIS, EPS) do not include parcels.
- No open-data dataset, open-source project or third-party aggregator offering railway PRR tracking was found.

## Official permission requirements

Before any integration code is written, obtain **written** confirmation from CRIS (GM/PMS) and/or the Railway Board Freight Marketing Directorate covering:

- the approved interface, authentication and environment URLs;
- the permitted fields and events, and whether they may be shown publicly;
- rate limits, caching limits and whether polling for notifications is allowed;
- commercial-use terms, attribution and disclaimer wording;
- data-protection obligations and retention limits.

## Known research limitations

- The tracking response format, error states and event names are unknown.
- How long a PRR remains queryable after delivery is unknown.
- Some official pages (Railway Board site, data.gov.in, PIB) refused automated fetches during research and were not verified.
- How PMS, the Rail Parcel App and the SCR RailParcel pilot relate to one another, and whether they share PRRs, is unknown.

## Questions pending with CRIS / Railway Board

1. Is there an approved interface through which a non-LSP third party can query PMS status by PRR?
2. If so, what are the application process, cost, rate limits and service level?
3. Which fields and events may be displayed publicly?
4. May results be cached, and for how long? May status changes be checked to send notifications?
5. Is commercial use permitted?
6. Is automated access to the tracking form prohibited, and are there published terms of use for the portal?
7. Is a deep link that pre-fills the PRR acceptable, and does one exist?
8. Is a PRR treated as personal or confidential data?
9. Which system is authoritative across PMS, the Rail Parcel App and the RailParcel pilot?
10. What does an expired or unknown PRR return?
11. What disclaimer wording is required, and may Indian Railways be named?
12. Is there an official SMS or helpline route for PRR status that users may be referred to?

## Prohibited integration methods

These are not to be built under any circumstances without written authorisation, and some (CAPTCHA bypass) not even then:

- Solving or bypassing the portal CAPTCHA, by code, OCR, AI or third-party solving services.
- Automating the portal (headless browsers, scripted form posts).
- Scraping portal HTML.
- Calling undocumented internal endpoints (`*.do` actions, `CRISPMSRestfulServices`, AJAX helpers).
- Replaying or reverse-engineering session cookies.
- Embedding the portal in an iframe.
- Proxying user CAPTCHA answers through our servers.
- Presenting fabricated, guessed or sample tracking data as real.

`tests/unit/security.test.ts` fails the build if application code references known internal endpoint names or makes network calls.

## Future authorised integration approach

1. Record the approval and its terms in a new ADR, linking the source documents.
2. Build `backend/` per [FUTURE_BACKEND_ARCHITECTURE.md](FUTURE_BACKEND_ARCHITECTURE.md).
3. Design the `TrackingProvider` types **against the provider's real documentation**. Do not invent a schema in advance.
4. Put contract tests on recorded, provider-approved sample responses, and label all fixtures as synthetic.
5. Enforce the agreed rate limits and cache TTLs in configuration, not in code constants.
6. Keep the official-portal hand-off as the fallback when the provider is unavailable.
