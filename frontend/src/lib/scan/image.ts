/** Longest edge, in pixels, the photo is scaled to before recognition. */
export const MAX_SCAN_EDGE = 2000;

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

/**
 * Draws the photo onto a canvas, downscaled and converted to high-contrast
 * greyscale, which helps recognition on phone photos of thermal-paper
 * receipts. Runs entirely in the browser.
 */
export async function prepareReceiptImage(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_SCAN_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas is not available");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = image;
    let min = 255;
    let max = 0;
    for (let i = 0; i < data.length; i += 4) {
      const grey = Math.round(0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!);
      data[i] = grey;
      if (grey < min) min = grey;
      if (grey > max) max = grey;
    }
    const range = Math.max(1, max - min);
    for (let i = 0; i < data.length; i += 4) {
      const stretched = Math.round(((data[i]! - min) * 255) / range);
      data[i] = data[i + 1] = data[i + 2] = stretched;
    }
    context.putImageData(image, 0, 0);
    return canvas;
  } finally {
    bitmap.close();
  }
}
