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
        expect(d).toMatchObject({ status: 'flagged', reason: 'amount_not_found', ocrAmount: 0 });
    });

    it('does not approve on a partial number (234 inside 2,340)', () => {
        expect(decide(analyzeReceipt(phonePe, 234), 234, 'digital').status).toBe('flagged');
    });

    it('flags a non-receipt image for a digital claim', () => {
        const d = decide(analyzeReceipt('a photo of a cat', 500), 500, 'digital');
        expect(d.reason).toBe('payment_type_mismatch');
    });

    it('flags zero or invalid claimed amounts', () => {
        expect(decide(analyzeReceipt('₹0 paid', 0), 0, 'digital').reason).toBe('invalid_amount');
        expect(decide(analyzeReceipt('', NaN), NaN, 'digital').reason).toBe('invalid_amount');
    });
});
