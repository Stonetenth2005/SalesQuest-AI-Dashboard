/**
 * Pure decision rules: turn an analysis (or a pipeline failure) into a status + comment.
 * The comment strings match what admins already see in production.
 */
import type { FlagReason, PaymentType, ReceiptAnalysis, VerificationDecision } from './types';

const COMMENTS: Record<FlagReason, string> = {
    duplicate: 'System Flag: Potential Duplicate (Hash Match). Please Review.',
    timeout: 'System Flag: Verification timed out. Moving to manual audit.',
    ocr_error: 'System Flag: Proof could not be read. Manual review required.',
    no_screenshot: 'System Flag: No manifest proof attached.',
    invalid_amount: 'System Flag: Claimed amount is invalid. Manual review required.',
    payment_type_mismatch: 'System Flag: Image does not look like a digital receipt (Payment Type Mismatch).',
    amount_not_found: 'System Flag: Amount not found in proof. Manual review required.',
};

export const APPROVED_COMMENT = 'Auto-Approved: Transaction verified successfully via OCR.';

export function flag(reason: FlagReason, detail?: string): VerificationDecision {
    return {
        status: 'flagged',
        reason,
        comment: detail ? `${COMMENTS[reason]} ${detail}` : COMMENTS[reason],
        ocrAmount: 0,
    };
}

export function decide(
    analysis: ReceiptAnalysis,
    claimedAmount: number,
    paymentType: PaymentType | null,
): VerificationDecision {
    if (!Number.isFinite(claimedAmount) || claimedAmount <= 0) {
        return flag('invalid_amount');
    }

    if (analysis.amountMatched) {
        return { status: 'approved', reason: null, comment: APPROVED_COMMENT, ocrAmount: claimedAmount };
    }

    if (paymentType === 'digital' && !analysis.looksDigital) {
        return flag('payment_type_mismatch');
    }

    return flag('amount_not_found');
}
