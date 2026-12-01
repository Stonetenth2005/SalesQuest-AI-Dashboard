/**
 * OCR verification pipeline: duplicate check → OCR → analysis → decision → persistence.
 *
 * Storage goes through the `VerificationStore` interface, so the engine itself has no
 * database dependency. `adapters/supabase.ts` provides the SalesQuest implementation.
 */
import { analyzeReceipt } from './analyze';
import { decide, flag } from './decide';
import { OcrTimeoutError, recognizeText } from './recognize';
import type {
    PaymentType,
    ReceiptAnalysis,
    VerificationDecision,
    VerifyInput,
    VerifyResult,
} from './types';

export type Recognizer = (imageUrl: string) => Promise<string>;

export interface VerificationStore {
    /** Id of another submission whose proof has the same hash, or null. */
    findDuplicate(hash: string, excludeSubmissionId: string): Promise<string | null>;
    getPaymentType(submissionId: string): Promise<PaymentType | null>;
    /** Writes the decision. `input.imageUrl` is empty when no proof was attached. */
    saveResult(input: VerifyInput, decision: VerificationDecision): Promise<void>;
    logFraud?(submissionId: string, duplicateOf: string): Promise<void>;
}

export interface VerifyOptions {
    store: VerificationStore;
    recognize?: Recognizer;
    logger?: Pick<Console, 'log' | 'warn' | 'error'>;
}

export interface ReceiptCheck {
    decision: VerificationDecision;
    analysis: ReceiptAnalysis | null;
}

/**
 * Stateless check of one image: no duplicate detection, no persistence.
 * Use it to try the engine on its own (scripts, tests, other apps).
 */
export async function verifyReceipt(
    imageUrl: string,
    claimedAmount: number,
    paymentType: PaymentType | null = 'digital',
    recognize: Recognizer = recognizeText,
): Promise<ReceiptCheck> {
    try {
        const text = await recognize(imageUrl);
        const analysis = analyzeReceipt(text, claimedAmount);
        return { decision: decide(analysis, claimedAmount, paymentType), analysis };
    } catch (err) {
        return { decision: flag(err instanceof OcrTimeoutError ? 'timeout' : 'ocr_error'), analysis: null };
    }
}

/** Full pipeline for one submission's proof image. */
export async function verifySubmission(input: VerifyInput, options: VerifyOptions): Promise<VerifyResult> {
    const { store, recognize = recognizeText, logger = console } = options;
    const tag = `[OCR ${input.submissionId.slice(0, 8)}]`;

    // 1. Duplicate proof (exact SHA-256 match on another submission).
    if (input.imageHash) {
        const duplicateOf = await store.findDuplicate(input.imageHash, input.submissionId);
        if (duplicateOf) {
            const decision = flag('duplicate', `Matches #${duplicateOf.slice(0, 8)}.`);
            await store.saveResult(input, decision);
            await store.logFraud?.(input.submissionId, duplicateOf);
            logger.warn(`${tag} duplicate of ${duplicateOf}`);
            return { ...decision, submissionId: input.submissionId, duplicateOf };
        }
    }

    // 2. OCR + analysis + decision.
    const paymentType = await store.getPaymentType(input.submissionId);
    const { decision, analysis } = await verifyReceipt(input.imageUrl, input.claimedAmount, paymentType, recognize);
    if (analysis) {
        logger.log(
            `${tag} ${decision.status} | claimed=${input.claimedAmount} ` +
            `found=[${analysis.amounts.slice(0, 10).join(', ')}] hints=[${analysis.digitalHints.join(', ')}]`,
        );
    } else {
        logger.error(`${tag} OCR failed: ${decision.reason}`);
    }

    // 3. Persist.
    await store.saveResult(input, decision);
    return { ...decision, submissionId: input.submissionId };
}

/** Flags a submission that has no proof attached. */
export async function flagMissingProof(submissionId: string, store: VerificationStore): Promise<VerifyResult> {
    const decision = flag('no_screenshot');
    await store.saveResult({ submissionId, imageUrl: '', claimedAmount: 0 }, decision);
    return { ...decision, submissionId };
}
