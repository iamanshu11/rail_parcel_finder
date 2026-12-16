# ADR-0005: Hindi support with locale-prefixed routes

- Status: Accepted
- Date: 2026-12-16

## Context

Many parcel customers read Hindi more comfortably than English. The app needed a second language without a translation service, cookies or client-side language detection that would flash the wrong text.

## Decision

- Every page lives under `/en/…` or `/hi/…` (the `app/[lang]` segment, following the Next.js 16 internationalisation guide). Each language therefore has its own indexable URL, `hreflang` alternates and `<html lang>`.
- `src/proxy.ts` redirects paths without a locale (`/`, `/help`) using the browser's `Accept-Language`. Hindi is chosen only when it outranks English. **No cookie is set**; the switcher is plain links.
- Strings live in typed dictionaries (`src/lib/i18n/dictionaries/en.ts` defines the shape, and `hi.ts` must match it). A unit test checks that keys, list lengths and `{placeholders}` match, and that the Hindi UI is really in Devanagari.
- Server components read the full dictionary. Client components receive only the `ui` section through `I18nProvider`.
- Inline formatting uses `**bold**` and `{slot}` tokens rendered as React nodes, never raw HTML.
- Terms that must match the receipt and the official portal (PRR, PNR, CAPTCHA, Track Now) stay in English in the Hindi text.

## Consequences

- Old links such as `/help` keep working through a redirect.
- Adding a language means one dictionary file plus one entry in `LOCALES`.
- The Hindi text was written for clarity, not certified. **A native speaker should review it before launch.**
