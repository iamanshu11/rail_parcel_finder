# Project overview

## Objective

Indian Railway Parcel Tracker helps people check an Indian Railways parcel using its 10-digit **PRR** (Progressive Reference Record) number. It is fast, mobile-friendly and private.

Phase 1 is a **hand-off assistant**. The app validates the PRR, copies it, and opens the official portal at <https://parcel.indianrail.gov.in/>, where the user completes the railway's own lookup, CAPTCHA included. The app never fetches, stores or displays parcel status.

> PRR is for **parcels**. PNR is for **passenger reservations**. This app handles PRR only.

## Target users

- Consignors who booked a parcel or luggage consignment and want to check on it.
- Consignees who received a PRR from the sender.
- Small businesses that send goods by rail and re-check several PRRs (on-device history).

## Current capabilities (Phase 1, implemented)

- PRR format validation: exactly 10 digits, not all zeros (Zod schema shared with a future backend).
- One-step hand-off: copy the PRR and open the fixed official URL in a new tab.
- Clipboard and popup-blocker fallbacks: manual "Copy PRR" button and a safe "Open official portal" link.
- Opt-in, on-device search history (Local Storage, max 20, no server).
- **Phase 2:** English and Hindi (`/en`, `/hi`), receipt scanning that reads the PRR from a photo on the device, sharing the PRR and steps through the phone's share sheet, and a redesigned, animated interface.
- Help/FAQ, About, Privacy and Disclaimer pages.
- Light, dark and system themes; responsive from 360 px; WCAG 2.2 AA target (axe-scanned).
- Strict nonce-based Content-Security-Policy and hardening headers.

## Current limitations

- **No parcel data in the app.** No officially supported, publicly available PRR tracking API has been identified ([API_INTEGRATION.md](API_INTEGRATION.md)).
- The official portal has no documented deep link, so the user pastes the PRR themselves.
- Format validation cannot tell whether a parcel exists: there is no documented checksum.
- Help content about wharfage, PRR expiry and the Rail Parcel App rollout is labelled "please confirm with Indian Railways" where it is unverified.

## Future direction

1. Seek written permission from CRIS / the Railway Board for official PRR status access.
2. Only if it is granted: add the backend and an `AuthorisedRailwayProvider` ([FUTURE_BACKEND_ARCHITECTURE.md](FUTURE_BACKEND_ARCHITECTURE.md)).
3. Only if the terms allow: show status, a timeline and opt-in notifications.

See [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md).
