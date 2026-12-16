/**
 * Where the on-device text-recognition engine is served from.
 *
 * `scripts/copy-ocr-assets.mjs` copies the Tesseract worker, WebAssembly core
 * and English model from node_modules into public/ocr/<version>/ before every
 * dev and build run, so nothing is loaded from a CDN. The version folder lets
 * the files be cached as immutable. A unit test checks this matches the
 * installed tesseract.js version.
 */
export const OCR_ENGINE_VERSION = "7.0.0";
export const OCR_ASSET_BASE = `/ocr/${OCR_ENGINE_VERSION}`;

export function ocrAssetUrls(origin: string) {
  const base = new URL(`${OCR_ASSET_BASE}/`, origin);
  return {
    workerPath: new URL("worker.min.js", base).toString(),
    corePath: new URL("core/", base).toString(),
    langPath: new URL("lang", base).toString(),
  };
}
