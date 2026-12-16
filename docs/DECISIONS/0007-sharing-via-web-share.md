# ADR-0007: Sharing through the device share sheet

- Status: Accepted
- Date: 2026-12-16

## Context

Receivers often don't know their PRR or where to track it. Senders want to forward it, typically on WhatsApp.

## Decision

- "Share" calls the Web Share API (`navigator.share`) with a translated message containing the PRR, the fixed official portal URL and the three steps. The OS share sheet lists WhatsApp, SMS, email and so on.
- Where Web Share is unavailable or refused (most desktop browsers), the message is copied to the clipboard instead. A dismissed share sheet is treated as "cancelled", and nothing is copied.
- The PRR appears only in the message body, **never in a URL**. We do not build `wa.me/?text=…` links, which would put the PRR in a third-party URL. The message travels from the user's device to the app they choose and never passes through our servers.

## Consequences

- No third-party SDKs or share endpoints.
- Unit tests check that no URL in the message contains the PRR. E2e tests cover both the share-sheet and copy paths.
