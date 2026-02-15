import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function GET(request: Request) {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        let query = supabaseAdmin
            .from('submissions')
            .select(`
        *,
        leaders (team_name),
        submission_items (*),
        screenshots (*)
      `)
            .order('created_at', { ascending: false });

        if (status && status !== 'All') {
            if (status.toLowerCase() === 'flagged') {
                query = query.in('status', ['flagged', 'pending']);
            } else {
                query = query.eq('status', status.toLowerCase());
            }
        }

        const { data, error } = await query;

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (err) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
