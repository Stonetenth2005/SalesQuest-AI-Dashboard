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
    | 'amount_not_found';

export interface ReceiptAnalysis {
    /** Every monetary-looking number found in the text, de-duplicated, in reading order. */
    amounts: number[];
    /** True when the claimed amount appears among `amounts`. */
    amountMatched: boolean;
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
    /** Amount the engine vouches for (the claimed amount on a match, otherwise 0). */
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
