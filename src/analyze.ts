/**
 * Pure receipt-text analysis. No I/O, so it is fully unit-testable.
 *
 * Designed for Indian payment receipts (GPay, PhonePe, Paytm, bank apps), where
 * amounts look like "₹1,500", "Rs. 1,50,000.00", "INR 1500", "1500/-".
 */
import type { ReceiptAnalysis } from './types';

const DIGITAL_HINTS = [
    'upi', 'transaction', 'txn', 'paid', 'payment', 'success', 'completed',
    'sent', 'received', 'bank', 'debited', 'credited', 'wallet', 'ref',
    'gpay', 'google pay', 'phonepe', 'paytm', 'bhim',
] as const;

/** Characters Tesseract commonly confuses with digits. Only applied inside numeric tokens. */
const LOOKALIKES: Record<string, string> = {
    o: '0', O: '0', D: '0', Q: '0',
    l: '1', I: '1', '|': '1', '!': '1', i: '1',
    z: '2', Z: '2',
    s: '5', S: '5',
    B: '8',
};

const CURRENCY_PREFIX = /^(?:₹|rs\.?|inr|r5\.?)/i;
const CURRENCY_SUFFIX = /(?:\/-|\/|-|inr|rs\.?)$/i;

// Accepts "1500", "1500.5", "1500.00", "1,500", "1,50,000.00", "150,000".
const AMOUNT_SHAPE = /^(?:\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d{1,2})?$/;

/** Lower-cases and collapses whitespace. Used for keyword detection. */
export function normalizeText(text: string): string {
    return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Tries to read one whitespace-separated token as a money amount.
 * Returns null when the token is not amount-shaped.
 */
export function parseAmountToken(rawToken: string): number | null {
    let token = rawToken
        .replace(/₹/g, '')
        .replace(/^[:(\[]+|[:)\].,;]+$/g, '');

    // Strip currency markers glued to the number, e.g. "Rs.1500" or "1500/-".
    token = token.replace(CURRENCY_PREFIX, '').replace(CURRENCY_SUFFIX, '');
    token = token.replace(/^[.:]+|[.:]+$/g, '');
    if (!token) return null;

    // A real amount must contain at least one genuine digit, and digits must dominate.
    // This stops words like "Sol" or "Is" from being read as "501" or "15".
    const realDigits = (token.match(/\d/g) ?? []).length;
    if (realDigits === 0) return null;
    const lookalikeCount = [...token].filter((c) => c in LOOKALIKES).length;
    if (lookalikeCount > realDigits) return null;

    const fixed = [...token].map((c) => LOOKALIKES[c] ?? c).join('');
    if (!AMOUNT_SHAPE.test(fixed)) return null;

    const value = Number(fixed.replace(/,/g, ''));
    return Number.isFinite(value) ? value : null;
}

/** Every amount-looking number in the text, in reading order, de-duplicated. */
export function extractAmounts(text: string): number[] {
    const seen = new Set<number>();
    const out: number[] = [];
    // "₹" often touches the number or the previous word, so treat it as a separator.
    for (const token of text.replace(/₹/g, ' ₹').split(/\s+/)) {
        const value = parseAmountToken(token);
        if (value !== null && !seen.has(value)) {
            seen.add(value);
            out.push(value);
        }
    }
    return out;
}

const CURRENCY_TOKEN = /^(?:₹|rs\.?|inr|r5\.?)$/i;
const CURRENCY_MARKED = /₹|^(?:rs\.?|inr|r5\.?)\d|\/-$/i;

/**
 * The amount the receipt itself shows: the first positive number carrying a currency
 * marker ("₹ 2,340", "Rs.1500", "INR 1500", "1500/-"). Bare numbers such as UTR/ref ids
 * and dates are ignored. Returns null when no such amount is found.
 */
export function findReceiptAmount(text: string): number | null {
    let prevIsCurrency = false;
    for (const token of text.replace(/₹/g, ' ₹').split(/\s+/)) {
        if (!token) continue;
        const value = parseAmountToken(token);
        if (value !== null && value > 0 && (prevIsCurrency || CURRENCY_MARKED.test(token))) {
            return value;
        }
        prevIsCurrency = CURRENCY_TOKEN.test(token.replace(/[:]+$/, ''));
    }
    return null;
}

export function findDigitalHints(text: string): string[] {
    const normalized = normalizeText(text);
    return DIGITAL_HINTS.filter((hint) => new RegExp(`\\b${hint}\\b`).test(normalized));
}

/** Compares in paise so 1500 and 1500.00 count as equal. */
export function amountsEqual(a: number, b: number): boolean {
    return Math.round(a * 100) === Math.round(b * 100);
}

export function analyzeReceipt(text: string, claimedAmount: number): ReceiptAnalysis {
    const amounts = extractAmounts(text);
    const digitalHints = findDigitalHints(text);
    return {
        amounts,
        amountMatched: amounts.some((a) => amountsEqual(a, claimedAmount)),
        detectedAmount: findReceiptAmount(text),
        looksDigital: digitalHints.length > 0,
        digitalHints,
    };
}
