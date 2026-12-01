export { analyzeReceipt, extractAmounts, findDigitalHints, parseAmountToken, amountsEqual } from './analyze';
export { decide, flag, APPROVED_COMMENT } from './decide';
export { recognizeText, OcrTimeoutError, DEFAULT_OCR_TIMEOUT_MS } from './recognize';
export { verifyReceipt, verifySubmission, flagMissingProof } from './engine';
export type { Recognizer, VerificationStore, VerifyOptions, ReceiptCheck } from './engine';
export { createSupabaseStore } from './adapters/supabase';
export type * from './types';
