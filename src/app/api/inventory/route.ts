import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAuth, isErrorResponse } from '@/utils/auth';

export async function GET(request: Request) {
    const authResult = await requireAuth();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const { searchParams } = new URL(request.url);
        let leader_id = searchParams.get('leader_id');

        // If user is a leader, they can only see their own inventory
        if (authResult.role === 'leader' && authResult.leaderId) {
            leader_id = authResult.leaderId;
        }

        let query = supabaseAdmin.from('market_inventory').select('*');

        if (leader_id) {
            query = query.eq('leader_id', leader_id);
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
