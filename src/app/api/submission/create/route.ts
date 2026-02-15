import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { processScreenshot } from '@/utils/ocr';
import { requireLeader, isErrorResponse } from '@/utils/auth';

export async function POST(request: Request) {
    // Require leader authentication
    const authResult = await requireLeader();
    if (isErrorResponse(authResult)) return authResult;

    // Use the authenticated leader's ID instead of trusting the request
    const authenticatedLeaderId = authResult.leaderId;

    try {
        const body = await request.json();
        const { payment_type, items, screenshots } = body;

        if (!payment_type || !items || !Array.isArray(items)) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        if (!screenshots || !Array.isArray(screenshots) || screenshots.length !== 1) {
            return NextResponse.json({ error: 'Security Protocol: Exactly one visual proof manifest is required per submission.' }, { status: 400 });
        }

        // Compute claimed_amount
        const claimed_amount = items.reduce((sum: number, item: any) => sum + (item.qty * item.price), 0);

        // 1. Insert Submission
        const { data: submission, error: submissionError } = await supabaseAdmin
            .from('submissions')
            .insert({
                leader_id: authenticatedLeaderId,
                payment_type,
                claimed_amount,
                status: 'pending'
            })
            .select()
            .single();

        if (submissionError) {
            return NextResponse.json({ error: submissionError.message }, { status: 500 });
        }

        // 2. Insert Submission Items
        const itemsToInsert = items.map((item: any) => ({
            submission_id: submission.id,
            product_name: item.product_name,
            quantity: item.qty,
            selling_price: item.price
        }));

        const { error: itemsError } = await supabaseAdmin
            .from('submission_items')
            .insert(itemsToInsert);

        if (itemsError) {
            return NextResponse.json({ error: itemsError.message }, { status: 500 });
        }

        // 3. Handle Screenshots and Trigger OCR
        if (screenshots && Array.isArray(screenshots) && screenshots.length > 0) {
            const screenshotsToInsert = screenshots.map((s: any) => ({
                submission_id: submission.id,
                image_url: typeof s === 'string' ? s : s.url,
                image_hash: typeof s === 'string' ? null : s.hash
            }));

            const { error: screenshotsError } = await supabaseAdmin
                .from('screenshots')
                .insert(screenshotsToInsert);

            if (screenshotsError) {
                console.error('Error inserting screenshots:', screenshotsError);
            } else {
                // Trigger OCR asynchronously - we don't await to keep response fast
                // But we use a self-invoking async function to catch errors
                (async () => {
                    for (const s of screenshots) {
                        const url = typeof s === 'string' ? s : s.url;
                        const hash = typeof s === 'string' ? null : s.hash;
                        try {
                            await processScreenshot(submission.id, url, claimed_amount, hash);
                        } catch (ocrErr) {
                            console.error(`OCR Background Error for ${url}:`, ocrErr);
                        }
                    }
                })();
            }
        } else {
            // No screenshots? Flag immediately for manual audit
            await supabaseAdmin.from('submissions').update({
                status: 'flagged',
                admin_comment: 'System Flag: No manifest proof attached.'
            }).eq('id', submission.id);
        }

        return NextResponse.json(submission);
    } catch (err) {
        console.error('Submission error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
