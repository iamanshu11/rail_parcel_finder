# Security policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems. Use GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability**.

Include the affected page or file, the steps to reproduce, and the impact. We aim to acknowledge reports within 7 days.

## Scope

In scope: this repository's code and configuration (for example CSP bypass, XSS, open redirect, PRR leakage, unsafe link handling).

Out of scope: the official Indian Railways portal (`parcel.indianrail.gov.in`) and other railway systems. Report issues there to CRIS / Indian Railways, not here. Do not test railway systems on this project's behalf.

## Project rules that are security controls

The app must never bypass or solve CAPTCHAs, scrape or automate the official portal, call undocumented railway endpoints, frame the portal, or send a PRR to any third party. Changes that do any of these will be rejected. See [docs/SECURITY.md](docs/SECURITY.md) and [ADR-0001](docs/DECISIONS/0001-link-out-handoff-no-data-fetching.md).
