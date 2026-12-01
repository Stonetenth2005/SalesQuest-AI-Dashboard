import { createWorker } from 'tesseract.js';

export class OcrTimeoutError extends Error {
    constructor(ms: number) {
        super(`OCR timed out after ${ms}ms`);
        this.name = 'OcrTimeoutError';
    }
}

export const DEFAULT_OCR_TIMEOUT_MS = 30_000;

/**
 * Runs Tesseract on an image URL and returns the raw text.
 * Uses a dedicated worker so a timeout really stops the job: the worker is terminated
 * instead of being left running in the background, which is what Promise.race alone did.
 */
export async function recognizeText(imageUrl: string, timeoutMs = DEFAULT_OCR_TIMEOUT_MS): Promise<string> {
    const worker = await createWorker('eng');
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new OcrTimeoutError(timeoutMs)), timeoutMs);
        });
        const result = await Promise.race([worker.recognize(imageUrl), timeout]);
        return result.data.text ?? '';
    } finally {
        if (timer) clearTimeout(timer);
        await worker.terminate().catch(() => undefined);
    }
}
