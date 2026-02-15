import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAuth, isErrorResponse } from '@/utils/auth';

export async function GET(request: Request) {
    const authResult = await requireAuth();
    if (isErrorResponse(authResult)) return authResult;

    console.log("[SETTINGS_API] Incoming GET request");
    try {
        const { searchParams } = new URL(request.url);
        const key = searchParams.get('key');
        console.log("[SETTINGS_API] Key Filter:", key);

        let query = supabaseAdmin.from('system_settings').select('*');
        if (key) {
            query = query.eq('key', key);
        }

        const { data, error } = await query;

        if (error) {
            console.error("[SETTINGS_API] Supabase Error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        console.log("[SETTINGS_API] Success, returning data");
        return NextResponse.json(data);
    } catch (err: any) {
        console.error("[SETTINGS_API] Fatal Crash:", err);
        return NextResponse.json({
            error: err.message || 'Internal Server Error',
            details: err.name,
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        }, { status: 500 });
    }
}
