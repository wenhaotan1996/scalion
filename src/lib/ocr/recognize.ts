/**
 * Reads the text in a photo, in the browser: the image never leaves the device.
 * The engine and language files come from /ocr (see scripts/copy-ocr-assets.mjs)
 * and are only downloaded when a photo is first read.
 */

/** Longest side in pixels. The engine reads very large letters worse, and slower. */
const MAX_SIDE = 1600;

/** Draws the photo upright at a readable size. Throws if it is not an image. */
async function prepare(file: Blob): Promise<HTMLCanvasElement> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d")!;
  // Transparent areas of a screenshot would otherwise read as black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas;
}

export type ReadOptions = {
  signal: AbortSignal;
  /** Called with 0 to 1 while the text is being read, after the files have loaded. */
  onProgress: (done: number) => void;
};

export async function readImageText(file: Blob, options: ReadOptions): Promise<string> {
  const { signal, onProgress } = options;
  const canvas = await prepare(file);
  const { createWorker, OEM } = await import("tesseract.js");
  signal.throwIfAborted();

  // The library can leave its promises unsettled after a failure or a cancel,
  // so every step races against this one.
  let fail: (reason: unknown) => void = () => {};
  const failed = new Promise<never>((_, reject) => {
    fail = reject;
  });
  const abort = () => fail(signal.reason);
  signal.addEventListener("abort", abort);

  const starting = createWorker(["eng", "chi_sim"], OEM.LSTM_ONLY, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr",
    workerBlobURL: false,
    logger: ({ status, progress }) => {
      if (status === "recognizing text" && !signal.aborted) onProgress(progress);
    },
    errorHandler: (error) => fail(error),
  });

  try {
    const worker = await Promise.race([starting, failed]);
    const read = async () => (await Promise.race([worker.recognize(canvas), failed])).data.text;
    const text = await read();
    if (!/\p{Script=Han}.*\p{Script=Han}/su.test(text)) return text;
    // Chinese amounts and units come out far better with Chinese read first.
    await Promise.race([worker.reinitialize("chi_sim+eng"), failed]);
    return await read();
  } finally {
    signal.removeEventListener("abort", abort);
    // Also reached on cancel while the engine is still starting.
    void starting.then((worker) => worker.terminate()).catch(() => {});
  }
}
