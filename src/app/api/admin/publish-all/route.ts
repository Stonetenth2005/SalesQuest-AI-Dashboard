import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function POST() {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        // 0. Irreversibility Check: If already live, prevent re-execution
        const { data: currentSettings } = await supabaseAdmin
            .from('system_settings')
            .select('value')
            .eq('key', 'leaderboard_visible')
            .maybeSingle();

        if (currentSettings?.value === true || currentSettings?.value === "true") {
            return NextResponse.json({ success: true, message: 'System is already in a Published state.' });
        }

        // 1. Update all deals to published = true
        const { error: dealsError } = await supabaseAdmin
            .from('deals')
            .update({ published: true })
            .eq('published', false);

        if (dealsError) throw dealsError;

        // 2. Toggle leaderboard_visible to true in system_settings
        const { error: settingsError } = await supabaseAdmin
            .from('system_settings')
            .upsert({
                key: 'leaderboard_visible',
                value: true,
                updated_at: new Date().toISOString()
            }, { onConflict: 'key' });

        if (settingsError) throw settingsError;

        // 3. Log the action
        await supabaseAdmin.from('audit_logs').insert({
            action: 'system_publish',
            target_type: 'system',
        });

        return NextResponse.json({ success: true, message: 'All deals published and leaderboard is now live.' });

    } catch (err: any) {
        console.error("Publish All error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
