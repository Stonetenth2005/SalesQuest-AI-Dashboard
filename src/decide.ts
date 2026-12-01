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
    no_amount_in_proof: 'System Flag: No amount could be read from the proof (blurry, cropped or not a receipt).',
    amount_overclaimed: 'System Flag: Claimed amount is higher than the amount on the proof.',
    amount_underclaimed: 'System Flag: Claimed amount is lower than the amount on the proof.',
    amount_typo: 'System Flag: Claimed amount looks like a typo of the amount on the proof.',
    amount_not_found: 'System Flag: Claimed amount not found in proof. Manual review required.',
};

const rupees = (n: number): string => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/** True when a and b differ only by a power of ten (missing/extra zero) or by digit order. */
function isLikelyTypo(a: number, b: number): boolean {
    const [lo, hi] = a < b ? [a, b] : [b, a];
    for (const factor of [10, 100, 1000]) {
        if (Math.round(lo * factor * 100) === Math.round(hi * 100)) return true;
    }
    const digits = (n: number) => String(Math.round(n * 100)).split('').sort().join('');
    return digits(a) === digits(b);
}

/** Explains why an unmatched claim was flagged, using what OCR actually found. */
function flagUnmatched(analysis: ReceiptAnalysis, claimedAmount: number): VerificationDecision {
    const claimed = rupees(claimedAmount);
    const shown = analysis.detectedAmount;

    if (analysis.amounts.length === 0) {
        return flag('no_amount_in_proof', `Claimed ${claimed}.`);
    }

    if (shown !== null) {
        if (isLikelyTypo(claimedAmount, shown)) {
            return flag('amount_typo', `Claimed ${claimed}, proof shows ${rupees(shown)}.`, shown);
        }
        if (shown < claimedAmount) {
            return flag(
                'amount_overclaimed',
                `Claimed ${claimed}, proof shows ${rupees(shown)} (${rupees(claimedAmount - shown)} more than paid).`,
                shown,
            );
        }
        return flag(
            'amount_underclaimed',
            `Claimed ${claimed}, proof shows ${rupees(shown)} (${rupees(shown - claimedAmount)} less than paid).`,
            shown,
        );
    }

    const seen = analysis.amounts.slice(0, 5).map(rupees).join(', ');
    return flag('amount_not_found', `Claimed ${claimed}; numbers read: ${seen}.`);
}

export const APPROVED_COMMENT = 'Auto-Approved: Transaction verified successfully via OCR.';

/** `ocrAmount` is the amount read from the proof, or 0 when none was identified. */
export function flag(reason: FlagReason, detail?: string, ocrAmount: number | null = null): VerificationDecision {
    return {
        status: 'flagged',
        reason,
        comment: detail ? `${COMMENTS[reason]} ${detail}` : COMMENTS[reason],
        ocrAmount: ocrAmount ?? 0,
    };
}

export function decide(
    analysis: ReceiptAnalysis,
    claimedAmount: number,
    paymentType: PaymentType | null,
): VerificationDecision {
    if (!Number.isFinite(claimedAmount) || claimedAmount <= 0) {
        return flag('invalid_amount', undefined, analysis.detectedAmount);
    }

    if (analysis.amountMatched) {
        return { status: 'approved', reason: null, comment: APPROVED_COMMENT, ocrAmount: claimedAmount };
    }

    if (paymentType === 'digital' && !analysis.looksDigital) {
        return flag('payment_type_mismatch', undefined, analysis.detectedAmount);
    }

    return flagUnmatched(analysis, claimedAmount);
}
