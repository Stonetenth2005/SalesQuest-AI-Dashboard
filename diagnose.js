import { supabaseAdmin } from './src/utils/supabase/admin.js';

async function diagnose() {
    const { data: subs, error } = await supabaseAdmin
        .from('submissions')
        .select('id, status, created_at, admin_comment')
        .eq('status', 'pending');

    if (error) {
        console.error("Error fetching pendings:", error);
        return;
    }

    console.log(`Found ${subs.length} pending submissions.`);

    for (const sub of subs) {
        const { data: screens } = await supabaseAdmin
            .from('screenshots')
            .select('ocr_amount, flag_reason')
            .eq('submission_id', sub.id);

        console.log(`Sub ${sub.id}: OCR Info ->`, screens);
    }
}

diagnose();
