import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function GET() {
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const { data: leaders, error: leadersError } = await supabaseAdmin
            .from('leaders')
            .select('*')
            .limit(5);

        const { data: admins, error: adminsError } = await supabaseAdmin
            .from('admins')
            .select('*')
            .limit(5);

        return NextResponse.json({
            status: 'ok',
            leaders: {
                data: leaders,
                error: leadersError
            },
            admins: {
                data: admins,
                error: adminsError
            },
            env: {
                url: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Missing',
                key: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Set' : 'Missing'
            }
        });
    } catch (err: any) {
        return NextResponse.json({
            status: 'error',
            message: err.message
        }, { status: 500 });
    }
}
