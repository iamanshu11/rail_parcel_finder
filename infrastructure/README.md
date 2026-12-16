# Infrastructure

No infrastructure code exists yet.

## Hosting requirements for the Phase 1 frontend

- A Node.js 22 runtime that runs `next start` (for example Vercel, a container, or a VM behind a reverse proxy). Static export is **not** supported, because pages are rendered per request to issue a fresh CSP nonce ([ADR-0002](../docs/DECISIONS/0002-strict-csp-with-nonces.md)).
- HTTPS everywhere. HSTS is sent in production; consider `preload` only once the domain is final.
- Set `NEXT_PUBLIC_SITE_URL` to the canonical origin at **build time**.
- Do not add a CDN or proxy rule that rewrites or strips `Content-Security-Policy`, or that caches HTML responses (the nonce would repeat).
- No analytics or log forwarders that capture request bodies. PRRs never appear in URLs, but keep it that way.

Docker, Terraform and similar files will be added only when there is a deployment target to describe.

## Phase 2 additions

- `npm run build` runs `prebuild`, which copies the OCR engine into `public/ocr/<version>/` (about 14 MB on disk, of which a device downloads about 7 MB on its first scan). Make sure the build step runs on the host (Vercel does this by default).
- Keep the `/ocr/*` headers from `next.config.ts` (its own CSP and immutable caching). A CDN may cache these files, since they are versioned by folder.
- `/` and other locale-less paths redirect by `Accept-Language` and send `Vary: Accept-Language`. CDNs must not cache that redirect without honouring `Vary`.

## Vercel

Live at https://rail-parcel-finder.vercel.app (project root directory: `frontend`). If `NEXT_PUBLIC_SITE_URL` is not set, the build uses Vercel's automatic `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL` for canonical links, the sitemap and Open Graph. Set `NEXT_PUBLIC_SITE_URL` once a custom domain is added.
