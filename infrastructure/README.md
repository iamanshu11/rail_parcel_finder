# Infrastructure

No infrastructure code exists yet.

## Hosting requirements for the Phase 1 frontend

- A Node.js 22 runtime that runs `next start` (for example Vercel, a container, or a VM behind a reverse proxy). Static export is **not** supported, because pages are rendered per request to issue a fresh CSP nonce ([ADR-0002](../docs/DECISIONS/0002-strict-csp-with-nonces.md)).
- HTTPS everywhere. HSTS is sent in production; consider `preload` only once the domain is final.
- Set `NEXT_PUBLIC_SITE_URL` to the canonical origin at **build time**.
- Do not add a CDN or proxy rule that rewrites or strips `Content-Security-Policy`, or that caches HTML responses (the nonce would repeat).
- No analytics or log forwarders that capture request bodies. PRRs never appear in URLs, but keep it that way.

Docker, Terraform and similar files will be added only when there is a deployment target to describe.
