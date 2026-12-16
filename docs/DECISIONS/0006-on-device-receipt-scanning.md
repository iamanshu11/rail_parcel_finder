# ADR-0006: On-device receipt scanning

- Status: Accepted
- Date: 2026-12-16

## Context

Typing a 10-digit PRR from a crumpled thermal receipt is error-prone. Cloud OCR services would upload a photo of a document that can carry names, phone numbers and addresses, which conflicts with the project's privacy promises and would introduce a third-party processor.

## Decision

- Use **tesseract.js 7** (Apache-2.0), running in a Web Worker in the browser. The photo never leaves the device.
- The worker, WebAssembly core (LSTM builds only) and English model (`4.0.0_best_int`, about 2.9 MB) are **self-hosted**. `scripts/copy-ocr-assets.mjs` copies them from `node_modules` into `public/ocr/<version>/` before every dev and build run. The output is git-ignored, and a unit test pins the version.
- The library is imported only when a scan starts, so non-scanners download nothing.
- `/ocr/*` responses carry their own CSP: `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'`. `'wasm-unsafe-eval'` allows compiling WebAssembly but not evaluating JavaScript strings. The page CSP is unchanged, and `workerBlobURL: false` avoids `blob:` workers.
- The photo is downscaled to 2000 px and converted to high-contrast greyscale on a canvas before recognition.
- `extractPrrCandidates` finds 10-digit numbers (joining space or hyphen splits, never cutting a window out of a longer number). It ranks those next to a "PRR" label first and flags likely phone numbers. **Every candidate is shown for the user to pick, and nothing is submitted automatically.**
- Capture uses `<input type="file" accept="image/*" capture="environment">`. That opens the phone's own camera app, so the page needs no `getUserMedia` and `Permissions-Policy: camera=()` stays in place.

## Consequences

- The first scan downloads about 7 MB from our own origin. The browser caches the model in IndexedDB, and clearing site data removes it.
- Recognition quality depends on the photo. The UI tells users to compare the number with their receipt.
- The e2e suite runs the real engine on a synthetic receipt image.
