import { describe, expect, it } from 'vitest';
import { analyzeReceipt, extractAmounts, findDigitalHints, parseAmountToken } from '../src/analyze';
import { decide } from '../src/decide';

describe('parseAmountToken', () => {
    it.each([
        ['1500', 1500],
        ['1,500', 1500],
        ['1,500.00', 1500],
        ['₹1,500', 1500],
        ['Rs.1500', 1500],
        ['1500/-', 1500],
        ['1,50,000.00', 150000],
        ['250.5', 250.5],
        ['1,5O0', 1500], // O misread for 0
        ['15S0', 1550], // S misread for 5
        ['l500', 1500], // l misread for 1
    ])('reads %s as %d', (token, expected) => {
        expect(parseAmountToken(token)).toBe(expected);
    });

    it.each(['Sol', 'Is', 'paid', '15/02/2026', '10:30', '', '₹', 'Rs.', 'SOS'])(
        'rejects non-amount token %j',
        (token) => {
            expect(parseAmountToken(token)).toBeNull();
        },
    );
});

describe('extractAmounts', () => {
    it('finds amounts in a GPay-style receipt', () => {
        const text = `Paid to RAHUL KUMAR\n₹1,500\nCompleted\n15 Feb 2026, 10:30 am\nUPI transaction ID 412345678901`;
        expect(extractAmounts(text)).toContain(1500);
    });

    it('handles the currency sign glued to the previous word', () => {
        expect(extractAmounts('Amount₹499.00 debited')).toContain(499);
    });
});

describe('findDigitalHints', () => {
    // The old engine replaced every "l" with "1" before keyword matching,
    // so "completed" and "wallet" could never match.
    it('matches words that contain the letter l', () => {
        expect(findDigitalHints('Payment Completed via Paytm Wallet')).toEqual(
            expect.arrayContaining(['completed', 'wallet', 'paytm', 'payment']),
        );
    });

    it('does not match hints inside other words', () => {
        expect(findDigitalHints('this is a handwritten bill sentence')).not.toContain('sent');
    });
});

describe('analyzeReceipt + decide', () => {
    const phonePe = `Transaction Successful\n₹ 2,340\nPaid to Store\nDebited from XXXX1234\nUTR: 123456789012`;

    it('approves when the claimed amount is on the receipt', () => {
        const d = decide(analyzeReceipt(phonePe, 2340), 2340, 'digital');
        expect(d.status).toBe('approved');
        expect(d.ocrAmount).toBe(2340);
    });

    it('flags when the amount differs', () => {
        const d = decide(analyzeReceipt(phonePe, 2400), 2400, 'digital');
        expect(d).toMatchObject({ status: 'flagged', ocrAmount: 2340 });
    });

    it('reports ocrAmount 0 when no amount is identified', () => {
        const d = decide(analyzeReceipt('a photo of a cat', 500), 500, 'digital');
        expect(d.ocrAmount).toBe(0);
    });

    it('detects the currency-marked amount, not ref ids', () => {
        expect(analyzeReceipt('UTR 123456789012 Paid Rs.1,500', 1).detectedAmount).toBe(1500);
        expect(analyzeReceipt('Ref 998877 amount 750/-', 1).detectedAmount).toBe(750);
        expect(analyzeReceipt('Ref 998877 amount 750', 1).detectedAmount).toBeNull();
    });

    it('does not approve on a partial number (234 inside 2,340)', () => {
        expect(decide(analyzeReceipt(phonePe, 234), 234, 'digital').status).toBe('flagged');
    });

    it('flags a non-receipt image for a digital claim', () => {
        const d = decide(analyzeReceipt('a photo of a cat', 500), 500, 'digital');
        expect(d.reason).toBe('payment_type_mismatch');
    });

    it('explains an overclaim with both amounts', () => {
        const d = decide(analyzeReceipt(phonePe, 2400), 2400, 'digital');
        expect(d.reason).toBe('amount_overclaimed');
        expect(d.comment).toContain('Claimed ₹2,400, proof shows ₹2,340 (₹60 more than paid)');
    });

    it('explains an underclaim', () => {
        const d = decide(analyzeReceipt(phonePe, 2000), 2000, 'digital');
        expect(d.reason).toBe('amount_underclaimed');
        expect(d.ocrAmount).toBe(2340);
    });

    it('calls out a likely typo (extra zero / swapped digits)', () => {
        expect(decide(analyzeReceipt(phonePe, 23400), 23400, 'digital').reason).toBe('amount_typo');
        expect(decide(analyzeReceipt(phonePe, 2430), 2430, 'digital').reason).toBe('amount_typo');
    });

    it('says when no amount could be read at all', () => {
        const d = decide(analyzeReceipt('Payment successful', 500), 500, 'digital');
        expect(d).toMatchObject({ reason: 'no_amount_in_proof', ocrAmount: 0 });
    });

    it('lists the numbers read when none is a marked amount', () => {
        const d = decide(analyzeReceipt('Paid ref 4471 to store', 500), 500, 'digital');
        expect(d.reason).toBe('amount_not_found');
        expect(d.comment).toContain('numbers read: ₹4,471');
    });

    it('flags zero or invalid claimed amounts', () => {
        expect(decide(analyzeReceipt('₹0 paid', 0), 0, 'digital').reason).toBe('invalid_amount');
        expect(decide(analyzeReceipt('', NaN), NaN, 'digital').reason).toBe('invalid_amount');
    });
});
