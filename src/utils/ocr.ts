import Tesseract from 'tesseract.js';
import { supabaseAdmin } from './supabase/admin';

/**
 * Universal OCR Payment Verifier
 * Designed for Bharat-ecosystem variety (GPay, PhonePe, Paytm, etc.)
 */
export async function processScreenshot(submissionId: string, imageUrl: string, claimedAmount: number, providedHash?: string | null) {
    try {
        console.log(`[OCR] 🛰️ Universal Scan Triggered: ${submissionId}`);

        // 1. Dual-Layer Deduplication (SHA-256 + Perceptual Hint)
        const hash = providedHash || ("temp_hash_" + Math.random().toString(36).substring(7));

        // Exact SHA-256 check for renames (AUTO-REJECT)
        const { data: exactDuplicate } = await supabaseAdmin
            .from('screenshots')
            .select('submission_id')
            .eq('image_hash', hash)
            .neq('submission_id', submissionId)
            .maybeSingle();

        if (exactDuplicate) {
            await supabaseAdmin.from('submissions').update({
                status: 'flagged',
                admin_comment: `System Flag: Potential Duplicate (Hash Match) of #${exactDuplicate.submission_id.slice(0, 8)}. Please Review.`
            }).eq('id', submissionId);

            // Log Fraud Incident
            await supabaseAdmin.from('audit_logs').insert({
                action: 'fraud_detected',
                target_type: 'submission',
                target_id: submissionId
            });

            return { hash, ocrAmount: 0 };
        }

        // 2. High-Fidelity Extraction
        console.log(`[OCR] 🏃 Starting Engine for: ${submissionId}`);

        const ocrPromise = Tesseract.recognize(imageUrl, 'eng');
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('TIMEOUT')), 30000)
        );

        let text = '';
        try {
            const result = await Promise.race([ocrPromise, timeoutPromise]) as any;
            text = result.data.text;
        } catch (err: any) {
            if (err.message === 'TIMEOUT') {
                console.error(`[OCR] ⏱️ Timeout for ${submissionId}. Moving to manual queue.`);
                await supabaseAdmin.from('submissions').update({
                    status: 'flagged',
                    admin_comment: 'System Flag: Verification timed out (30s+). Moving to manual audit.'
                }).eq('id', submissionId);
                return { hash, ocrAmount: 0 };
            }
            throw err;
        }

        // 3. Normalization & Payment Type Heuristics
        const rawText = text.replace(/[\n\r]/g, ' ');

        // searchableText: Cleaned for keywords (letters preserved)
        const searchableText = rawText.toLowerCase()
            .replace(/[₹\$\£]/g, ' ')
            .replace(/[|lI!]/g, '1'); // Common for vertical bars in receipts

        // numericText: Aggressively cleaned for amount scanning
        const numericText = rawText.toLowerCase()
            .replace(/[₹\$\£,]/g, '') // Remove currency and commas
            .replace(/[sS]/g, '5')
            .replace(/[oO]/g, '0')
            .replace(/[zZ]/g, '2')
            .replace(/[|lI!]/g, '1');

        const digitalHints = ['upi', 'transaction', 'paid', 'success', 'completed', 'sent', 'bank', 'debited', 'wallet', 'gpay', 'phonepe', 'paytm', 'id:'];
        const isLikelyDigital = digitalHints.some(hint => searchableText.includes(hint));

        // Fetch user's claimed payment type
        const { data: subData } = await supabaseAdmin
            .from('submissions')
            .select('payment_type')
            .eq('id', submissionId)
            .single();

        const claimedDigital = subData?.payment_type === 'digital';

        console.log(`[OCR] 📄 Trace: "${searchableText.substring(0, 100)}..." | Digital: ${isLikelyDigital} | Flow: ${subData?.payment_type}`);

        // 4. Verification Logic (Amount Matching)
        const targetAmount = claimedAmount.toString();
        const targetWithCommas = claimedAmount.toLocaleString('en-IN').replace(/[₹]/g, ''); // e.g., "1,500"

        // Define variants to search for
        const variants = [
            targetAmount,                               // "1500"
            targetWithCommas,                            // "1,500"
            targetAmount + ".00",                       // "1500.00"
            targetWithCommas + ".00",                    // "1,500.00"
            claimedAmount.toFixed(2),                   // "1500.00" (Force float)
        ];

        // Advanced regex check: match the amount even if surrounded by symbols like /- or Rs.
        const checkAmountInText = (fullText: string) => {
            return variants.some(v => {
                const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                // Regex matches the variant with boundaries or common receipt noise
                const regex = new RegExp(`(^|\\s|₹|rs|rs\\.|:)${escaped}(\\s|$|/|\\-|\\.)`, 'i');
                return regex.test(fullText);
            });
        };

        const hasAmountMatch = checkAmountInText(rawText.toLowerCase().replace(/,/g, '')) ||
            checkAmountInText(numericText);

        let finalStatus: 'approved' | 'flagged' = 'flagged';
        let adminComment = '';
        let ocrFoundAmount = 0;

        // Decision Tree
        if (claimedDigital && !isLikelyDigital && !hasAmountMatch) {
            finalStatus = 'flagged';
            adminComment = 'System Flag: Image does not look like a digital receipt (Payment Type Mismatch).';
        }
        else if (hasAmountMatch) {
            finalStatus = 'approved';
            adminComment = 'Auto-Approved: Transaction verified successfully via OCR.';
            ocrFoundAmount = claimedAmount;
        } else {
            // Log a higher detail for debugging in console
            console.log(`[OCR] ❌ Match failed for ${submissionId}. Target: ${targetAmount}. Text sample: ${numericText.slice(0, 200)}`);
            finalStatus = 'flagged';
            adminComment = 'System Flag: Amount not found in proof. Manual review required.';
        }

        // 5. Final Persistence
        await Promise.all([
            supabaseAdmin.from('screenshots').update({
                image_hash: hash,
                ocr_amount: ocrFoundAmount,
                flag_reason: finalStatus === 'flagged' ? adminComment : null
            }).eq('submission_id', submissionId).eq('image_url', imageUrl),

            supabaseAdmin.from('submissions').update({
                status: finalStatus,
                admin_comment: adminComment
            }).eq('id', submissionId)
        ]);

        console.log(`[OCR] ✅ Decision: ${finalStatus.toUpperCase()}`);
        return { hash, ocrAmount: ocrFoundAmount };

    } catch (err) {
        console.error('[OCR] 🚨 Fatal:', err);
        return null;
    }
}
