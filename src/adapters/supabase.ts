/**
 * VerificationStore backed by the SalesQuest Supabase schema
 * (`submissions`, `screenshots`, `audit_logs`). Pass a service-role client.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { VerificationStore } from '../engine';
import type { PaymentType } from '../types';

export function createSupabaseStore(client: SupabaseClient): VerificationStore {
    return {
        async findDuplicate(hash, excludeSubmissionId) {
            // `.limit(1)`, not `.maybeSingle()`: maybeSingle errors when 2+ rows match,
            // which silently skipped the fraud check for images reused more than once.
            const { data, error } = await client
                .from('screenshots')
                .select('submission_id')
                .eq('image_hash', hash)
                .neq('submission_id', excludeSubmissionId)
                .limit(1);
            if (error) throw error;
            return (data?.[0]?.submission_id as string | undefined) ?? null;
        },

        async getPaymentType(submissionId) {
            const { data, error } = await client
                .from('submissions')
                .select('payment_type')
                .eq('id', submissionId)
                .maybeSingle();
            if (error) throw error;
            return (data?.payment_type as PaymentType | undefined) ?? null;
        },

        async saveResult(input, decision) {
            const writes = [
                // Only move submissions that are still awaiting the engine, so a late OCR
                // result can never overwrite an admin's manual approval or rejection.
                client
                    .from('submissions')
                    .update({ status: decision.status, admin_comment: decision.comment })
                    .eq('id', input.submissionId)
                    .eq('status', 'pending'),
            ];

            if (input.imageUrl) {
                const screenshotUpdate: Record<string, unknown> = {
                    ocr_amount: decision.ocrAmount,
                    flag_reason: decision.status === 'flagged' ? decision.comment : null,
                };
                if (input.imageHash) screenshotUpdate.image_hash = input.imageHash;
                writes.push(
                    client
                        .from('screenshots')
                        .update(screenshotUpdate)
                        .eq('submission_id', input.submissionId)
                        .eq('image_url', input.imageUrl),
                );
            }

            for (const { error } of await Promise.all(writes)) {
                if (error) throw error;
            }
        },

        async logFraud(submissionId) {
            const { error } = await client.from('audit_logs').insert({
                action: 'fraud_detected',
                target_type: 'submission',
                target_id: submissionId,
            });
            if (error) throw error;
        },
    };
}
