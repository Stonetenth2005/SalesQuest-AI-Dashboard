export type PaymentType = 'cash' | 'digital';

/** Outcome the engine writes back to `submissions.status`. */
export type VerificationStatus = 'approved' | 'flagged';

export type FlagReason =
    | 'duplicate'
    | 'timeout'
    | 'ocr_error'
    | 'no_screenshot'
    | 'invalid_amount'
    | 'payment_type_mismatch'
    /** No amount-like number could be read from the proof at all. */
    | 'no_amount_in_proof'
    /** The proof shows a smaller amount than was claimed. */
    | 'amount_overclaimed'
    /** The proof shows a larger amount than was claimed. */
    | 'amount_underclaimed'
    /** The proof's amount differs from the claim only by a missing/extra zero or swapped digits. */
    | 'amount_typo'
    /** Numbers were read, but none matched the claim and none was marked as the paid amount. */
    | 'amount_not_found';

export interface ReceiptAnalysis {
    /** Every monetary-looking number found in the text, de-duplicated, in reading order. */
    amounts: number[];
    /** True when the claimed amount appears among `amounts`. */
    amountMatched: boolean;
    /** The currency-marked amount the receipt shows (e.g. "₹ 2,340"), or null if none was identified. */
    detectedAmount: number | null;
    /** True when the text contains wording typical of a UPI / bank / wallet receipt. */
    looksDigital: boolean;
    /** Which receipt keywords were found (for debugging and the admin view). */
    digitalHints: string[];
}

export interface VerificationDecision {
    status: VerificationStatus;
    reason: FlagReason | null;
    /** Comment shown to admins and leaders. */
    comment: string;
    /** Amount read from the proof: the claimed amount on a match, else the receipt's detected amount, else 0. */
    ocrAmount: number;
}

export interface VerifyInput {
    submissionId: string;
    imageUrl: string;
    claimedAmount: number;
    imageHash?: string | null;
}

export interface VerifyResult extends VerificationDecision {
    submissionId: string;
    /** Submission id this proof duplicates, when one is found. */
    duplicateOf?: string;
}
