import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { processScreenshot } from '@/utils/ocr';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function GET() {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        // 1. Fetch all pending submissions
        const { data: pendings, error } = await supabaseAdmin
            .from('submissions')
            .select(`
                id,
                claimed_amount,
                status,
                screenshots (image_url, image_hash)
            `)
            .eq('status', 'pending');

        if (error) throw error;

        const results = [];
        for (const sub of pendings || []) {
            if (sub.screenshots && sub.screenshots.length > 0) {
                console.log(`[SYNC] Processing Pending Sub: ${sub.id}`);
                const res = await processScreenshot(sub.id, sub.screenshots[0].image_url, sub.claimed_amount, sub.screenshots[0].image_hash);
                results.push({ id: sub.id, result: res });
            } else {
                // If no screenshots, flag it as unreadable
                await supabaseAdmin
                    .from('submissions')
                    .update({
                        status: 'flagged',
                        admin_comment: 'System Flag: No manifest proof attached.'
                    })
                    .eq('id', sub.id);
                results.push({ id: sub.id, result: 'No screenshot, flagged' });
            }
        }

        return NextResponse.json({
            found: pendings?.length || 0,
            processed: results.length,
            details: results
        });

    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
