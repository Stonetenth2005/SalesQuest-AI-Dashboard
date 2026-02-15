import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function GET() {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const { data: leaders, error: leadersError } = await supabaseAdmin
            .from('leaders')
            .select('id, team_name, email, warning_message, status')
            .order('team_name', { ascending: true });

        if (leadersError) throw leadersError;

        const { data: globalMsg, error: globalError } = await supabaseAdmin
            .from('system_settings')
            .select('value')
            .eq('key', 'global_announcement')
            .maybeSingle();

        return NextResponse.json({
            leaders,
            globalAnnouncement: globalMsg?.value || null
        });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const body = await request.json();
        const { type, target_id, message } = body;

        if (type === 'global') {
            const { error } = await supabaseAdmin
                .from('system_settings')
                .upsert({
                    key: 'global_announcement',
                    value: message ? JSON.stringify(message) : null,
                    updated_at: new Date().toISOString()
                });

            if (error) throw error;

            await supabaseAdmin.from('audit_logs').insert({
                action: 'global_announcement_update',
                target_type: 'system'
            });

            return NextResponse.json({ success: true });
        }

        if (type === 'local') {
            if (!target_id) return NextResponse.json({ error: 'Missing target_id' }, { status: 400 });

            const { error } = await supabaseAdmin
                .from('leaders')
                .update({ warning_message: message || null })
                .eq('id', target_id);

            if (error) throw error;

            await supabaseAdmin.from('audit_logs').insert({
                action: 'warning_message_update',
                target_type: 'leader',
                target_id: target_id
            });

            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
