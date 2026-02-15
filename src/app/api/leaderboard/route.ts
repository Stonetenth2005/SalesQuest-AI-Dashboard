import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAuth, isErrorResponse } from '@/utils/auth';

export async function GET(request: Request) {
    const authResult = await requireAuth();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const { searchParams } = new URL(request.url);
        const limit = searchParams.get('limit');

        let query = supabaseAdmin
            .from('leaderboard')
            .select('*')
            .order('profit', { ascending: false });

        if (limit) {
            query = query.limit(parseInt(limit));
        }

        const { data, error } = await query;

        if (error) {
            console.error("Leaderboard API Error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (err: any) {
        console.error("Leaderboard API Catch:", err);
        return NextResponse.json({
            error: err.message || 'Internal Server Error',
            details: err.name,
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        }, { status: 500 });
    }
}
