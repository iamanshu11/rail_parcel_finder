# ADR-0002: Strict CSP with per-request nonces

- Status: Accepted
- Date: 2026-12-16

## Context

The requirement is a strict Content-Security-Policy without `unsafe-inline` or `unsafe-eval` unless unavoidable. Next.js 16 inlines bootstrap and flight-data `<script>` tags on every page, and we add one inline script so the theme is applied before paint (no flash).

We first tried a static policy (hash of the theme script plus experimental SRI). It blocked Next's inline flight scripts and broke hydration: the form never became interactive. That option was rejected after testing.

## Decision

- `src/proxy.ts` (Next 16's renamed middleware) creates a 128-bit nonce per request and sends `script-src 'self' 'nonce-…' 'strict-dynamic'` and `style-src 'self' 'nonce-…'`.
- The root layout reads the nonce from the `x-nonce` request header and puts it on the theme script. Next applies it to its own scripts automatically.
- Development adds `'unsafe-eval'` and `'unsafe-inline'` (styles only), which React's dev tooling needs. Production has neither, and a unit test enforces that.
- `cacheComponents` and `partialPrefetching` are set to `false` in `next.config.ts`, because a nonce must be unique per response and so pages render dynamically.

## Consequences

- Pages are rendered per request (`ƒ` in the build output); they cannot be served as static HTML from a CDN. The pages are tiny and fetch no data, so the cost is low. Static assets are still immutable and cached.
- Next.js has said Cache Components will become the default in a future major version. When upgrading, re-check whether a nonce CSP is still compatible, or move to a hash-based policy if Next gains first-class support for it. Do not loosen the CSP to make an upgrade pass.
- Hosting must run the Next.js server (Node runtime). A static export is not possible with this policy.
