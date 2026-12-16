import { ocrAssetUrls } from "@/lib/scan/ocr-assets";
import { prepareReceiptImage } from "@/lib/scan/image";

export type OcrPhase = "loading" | "reading";

export interface OcrProgress {
  phase: OcrPhase;
  /** 0–1 */
  progress: number;
}

/**
 * Reads the text on a receipt photo, on the device.
 *
 * - tesseract.js is imported only when a scan starts, so it costs nothing
 *   for people who never scan.
 * - Worker, WebAssembly core and model come from this site (OCR_ASSET_BASE);
 *   `workerBlobURL: false` keeps the CSP free of blob: workers.
 * - The model is cached by the browser (IndexedDB) after the first scan.
 * - The worker is terminated after each scan; the photo is never uploaded.
 */
export async function recognizeReceipt(
  file: File,
  onProgress: (progress: OcrProgress) => void,
  signal?: AbortSignal,
): Promise<string> {
  const canvas = await prepareReceiptImage(file);
  throwIfAborted(signal);

  const { createWorker, OEM } = await import("tesseract.js");
  throwIfAborted(signal);

  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    ...ocrAssetUrls(window.location.origin),
    workerBlobURL: false,
    logger: (message: { status: string; progress: number }) => {
      const reading = message.status === "recognizing text";
      onProgress({ phase: reading ? "reading" : "loading", progress: clamp(message.progress) });
    },
  });

  const abort = () => void worker.terminate();
  signal?.addEventListener("abort", abort, { once: true });
  try {
    throwIfAborted(signal);
    const result = await worker.recognize(canvas);
    return result.data.text;
  } finally {
    signal?.removeEventListener("abort", abort);
    await worker.terminate().catch(() => undefined);
  }
}

function clamp(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Scan cancelled", "AbortError");
}
