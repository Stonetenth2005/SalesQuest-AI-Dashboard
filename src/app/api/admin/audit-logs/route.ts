import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function GET() {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const { data: logs, error } = await supabaseAdmin
            .from('audit_logs')
            .select(`
                *,
                admins (email)
            `)
            .order('created_at', { ascending: false })
            .limit(50); // Limit to last 50 logs

        if (error) throw error;

        return NextResponse.json(logs);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
