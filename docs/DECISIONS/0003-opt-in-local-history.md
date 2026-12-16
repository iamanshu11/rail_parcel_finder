# ADR-0003: Opt-in, on-device history

- Status: Accepted
- Date: 2026-12-16

## Context

Repeat users (for example small businesses) re-check several PRRs. Phase 1 has no backend, and a PRR could be linked to a person by someone with other records. Local Storage is unencrypted and readable by any script on our origin.

## Decision

- History is **off by default** and enabled by an explicit checkbox.
- It stores only `{ prr, searchedAt }` under a versioned key (`rpt:history:v1`), with at most 20 entries, de-duplicated and newest first.
- Every read is re-validated with Zod. Invalid or extra data is dropped, and corrupted JSON falls back to an empty list.
- Where storage is unavailable, the app keeps working in memory and tells the user that history cannot be saved.
- History is never sent anywhere. There is no server-side history.

## Consequences

- Privacy by default; the privacy page explains the risk on shared devices.
- No sync between devices. That is acceptable for Phase 1.
- The `useSyncExternalStore` store keeps tabs in sync through the `storage` event, and avoids hydration mismatch with a server snapshot.
