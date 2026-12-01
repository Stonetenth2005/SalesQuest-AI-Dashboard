# SalesQuest OCR Engine

Checks payment-receipt screenshots (UPI, GPay, PhonePe, Paytm, bank apps) against the
amount a team claims. The result is either **auto-approved** or **flagged for manual review**.

This branch holds only the engine. The dashboard lives on `main` and `refactor/clean-architecture`.

## How it works

```
image ──► duplicate check (SHA-256) ──► Tesseract OCR (30 s timeout)
      ──► analyze: extract amounts + receipt keywords
      ──► decide: approved | flagged(reason)
      ──► persist through a VerificationStore
```

| Module | Role | I/O |
|---|---|---|
| `src/analyze.ts` | Reads amounts (`₹1,50,000.00`, `Rs.1500`, `1500/-`, misread characters like `1,5O0`) and receipt keywords | none, pure |
| `src/decide.ts` | Applies the approve/flag rules and builds the admin comment | none, pure |
| `src/recognize.ts` | Tesseract wrapper. A timeout stops the worker. | OCR |
| `src/engine.ts` | `verifySubmission` (full pipeline) and `verifyReceipt` (single image, no store) | via store |
| `src/adapters/supabase.ts` | `VerificationStore` for the SalesQuest tables | Supabase |

### Decision rules
1. The proof hash matches another submission → **flagged** `duplicate`, plus a `fraud_detected` audit log entry.
2. OCR times out or fails → **flagged** `timeout` / `ocr_error`.
3. The claimed amount is ≤ 0 or not a number → **flagged** `invalid_amount`.
4. The claimed amount is found in the receipt → **approved**.
5. A digital claim with no receipt keywords → **flagged** `payment_type_mismatch`.
6. Otherwise → **flagged** `amount_not_found`.

The Supabase store only updates submissions that are still `pending`, so a late OCR result
never overwrites an admin's decision.

## Usage

```ts
import { verifySubmission, flagMissingProof, createSupabaseStore } from '@salesquest/ocr-engine';

const store = createSupabaseStore(supabaseAdmin); // service-role client

await verifySubmission(
  { submissionId, imageUrl, claimedAmount, imageHash },
  { store },
);

await flagMissingProof(submissionId, store); // a submission with no screenshot
```

In a Next.js route, run it after the response is sent with `after()` from `next/server`.
That keeps the serverless function alive until OCR finishes:

```ts
after(() => verifySubmission(input, { store }));
```

To use other storage, implement `VerificationStore`, which has 4 methods.

## Scripts

```bash
npm install
npm test                                     # 36 unit tests (no network, no DB)
npm run typecheck
npm run build                                # emits dist/
npm run try -- ./receipt.png 1500 digital    # run real OCR on one image and print the analysis
```

## Fixes compared with the old `src/utils/ocr.ts`
- Keyword matching used to replace every `l` with `1`, so `completed` and `wallet` never matched.
- The duplicate lookup used `.maybeSingle()`, which errors once there are 2+ matches and skipped the fraud check. It now uses `.limit(1)`.
- A timeout used to leave Tesseract running in the background. The worker is now terminated.
- A random `temp_hash_*` was written when no hash was provided. Now nothing is written.
- A late OCR result could overwrite an admin's manual decision. Now only `pending` submissions are updated.
- Amount matching used to apply global character swaps (s→5, o→0) to the whole text. Numbers are now parsed token by token, and a partial number such as `234` inside `2,340` no longer matches.
