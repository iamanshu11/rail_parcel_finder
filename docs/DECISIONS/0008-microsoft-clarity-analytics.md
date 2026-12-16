# ADR-0008: Microsoft Clarity usage analytics

- Status: Accepted
- Date: 2026-12-16

## Context

The owner wants to see how visitors use the site (where they click, where they stop) to improve it. The project's privacy rules still forbid sending a PRR to analytics or third parties.

## Decision

- Add Microsoft Clarity (project `ztythvsve2`) using Microsoft's standard loader, kept as a constant in `src/lib/analytics/clarity.ts`. It is inlined by the root layout with the request's CSP nonce, like the theme script. `'strict-dynamic'` then trusts the clarity.ms scripts it inserts. No `'unsafe-inline'` was added.
- Load it **only when `VERCEL_ENV === "production"`**. The proxy adds Clarity's origins to `connect-src` and `img-src` only in that case.
- Mask every place a PRR or receipt photo can appear with `data-clarity-mask`: the whole tracking workspace and every `<dialog>`. Unit tests check that the masks exist and that PRR components only render inside the workspace. A manual check on 16 Dec 2026 decoded Clarity's uploads and found no trace of a typed and submitted test PRR.
- Load for every visitor without a consent prompt (owner's choice). Disclose it in the footer and on the privacy page in both languages.

## Consequences

- Third-party cookies and requests to clarity.ms and bing.com on production. Users with content blockers won't be counted.
- **Open:** confirm consent requirements under the DPDP Act 2023 and Clarity's terms. Add an opt-in banner if required.
- **Letter to CRIS:** the draft letter says the app uses "no tracking cookies, analytics or advertising". That sentence must be updated before sending.
- New components that show a PRR outside the workspace or a dialog must add `MASK_FROM_ANALYTICS`.
