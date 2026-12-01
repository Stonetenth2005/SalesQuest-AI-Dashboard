import { describe, expect, it, vi } from 'vitest';
import { flagMissingProof, verifyReceipt, verifySubmission, type VerificationStore } from '../src/engine';
import { OcrTimeoutError } from '../src/recognize';

const RECEIPT = 'Payment Successful ₹1,500 paid to Store via UPI';
const silent = { log: () => {}, warn: () => {}, error: () => {} };

function fakeStore(overrides: Partial<VerificationStore> = {}): VerificationStore {
    return {
        findDuplicate: vi.fn(async () => null),
        getPaymentType: vi.fn(async () => 'digital' as const),
        saveResult: vi.fn(async () => {}),
        logFraud: vi.fn(async () => {}),
        ...overrides,
    };
}

const input = { submissionId: 'sub-0001-aaaa', imageUrl: 'https://x/proof.png', claimedAmount: 1500, imageHash: 'abc' };

describe('verifySubmission', () => {
    it('approves and saves when the amount matches', async () => {
        const store = fakeStore();
        const result = await verifySubmission(input, { store, recognize: async () => RECEIPT, logger: silent });
        expect(result.status).toBe('approved');
        expect(store.saveResult).toHaveBeenCalledWith(input, expect.objectContaining({ status: 'approved' }));
    });

    it('flags duplicates without running OCR and logs fraud', async () => {
        const recognize = vi.fn(async () => RECEIPT);
        const store = fakeStore({ findDuplicate: vi.fn(async () => 'sub-9999-bbbb') });
        const result = await verifySubmission(input, { store, recognize, logger: silent });
        expect(result).toMatchObject({ status: 'flagged', reason: 'duplicate', duplicateOf: 'sub-9999-bbbb' });
        expect(recognize).not.toHaveBeenCalled();
        expect(store.logFraud).toHaveBeenCalledWith(input.submissionId, 'sub-9999-bbbb');
    });

    it('skips the duplicate check when there is no hash', async () => {
        const store = fakeStore();
        await verifySubmission({ ...input, imageHash: null }, { store, recognize: async () => RECEIPT, logger: silent });
        expect(store.findDuplicate).not.toHaveBeenCalled();
    });

    it('flags on OCR timeout', async () => {
        const store = fakeStore();
        const result = await verifySubmission(input, {
            store,
            recognize: async () => { throw new OcrTimeoutError(10); },
            logger: silent,
        });
        expect(result.reason).toBe('timeout');
        expect(store.saveResult).toHaveBeenCalled();
    });

    it('flags on other OCR errors', async () => {
        const result = await verifySubmission(input, {
            store: fakeStore(),
            recognize: async () => { throw new Error('bad image'); },
            logger: silent,
        });
        expect(result.reason).toBe('ocr_error');
    });
});

describe('verifyReceipt', () => {
    it('works without a store', async () => {
        const { decision, analysis } = await verifyReceipt('img', 1500, 'digital', async () => RECEIPT);
        expect(decision.status).toBe('approved');
        expect(analysis?.amounts).toContain(1500);
    });
});

describe('flagMissingProof', () => {
    it('saves a no_screenshot flag with no image url', async () => {
        const store = fakeStore();
        const result = await flagMissingProof('sub-1', store);
        expect(result.reason).toBe('no_screenshot');
        expect(store.saveResult).toHaveBeenCalledWith(
            expect.objectContaining({ submissionId: 'sub-1', imageUrl: '' }),
            expect.objectContaining({ status: 'flagged' }),
        );
    });
});
