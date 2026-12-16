// Copies the on-device OCR engine into public/ocr/<version>/ so the browser
// loads it from this site, never from a CDN. Runs before `next dev` and
// `next build` (predev/prebuild). Output is git-ignored.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modules = join(root, "node_modules");
const version = JSON.parse(readFileSync(join(modules, "tesseract.js", "package.json"), "utf8")).version;

const outRoot = join(root, "public", "ocr");
const out = join(outRoot, version);

// Only the LSTM cores are needed (the app always uses OEM.LSTM_ONLY);
// the worker picks the fastest one the device supports.
const files = [
  [join(modules, "tesseract.js", "dist", "worker.min.js"), join(out, "worker.min.js")],
  ...["tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-relaxedsimd-lstm.wasm.js"].map(
    (name) => [join(modules, "tesseract.js-core", name), join(out, "core", name)],
  ),
  [join(modules, "@tesseract.js-data", "eng", "4.0.0_best_int", "eng.traineddata.gz"), join(out, "lang", "eng.traineddata.gz")],
];

if (existsSync(outRoot)) {
  for (const entry of readdirSync(outRoot)) if (entry !== version) rmSync(join(outRoot, entry), { recursive: true, force: true });
}
for (const [from, to] of files) {
  if (!existsSync(from)) throw new Error(`OCR asset missing: ${from}. Run npm ci.`);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
}
console.log(`OCR engine ${version} copied to public/ocr/${version}`);
