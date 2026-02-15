import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireLeader, isErrorResponse } from '@/utils/auth';

export async function GET(request: Request) {
    // Require leader authentication
    const authResult = await requireLeader();
    if (isErrorResponse(authResult)) return authResult;

    // Use the authenticated leader's ID - ignore any query parameter
    const authenticatedLeaderId = authResult.leaderId;

    try {
        const { data, error } = await supabaseAdmin
            .from('deals')
            .select(`
                *,
                products:deal_products (
                    product_name,
                    quantity,
                    cost
                )
            `)
            .eq('leader_id', authenticatedLeaderId)
            .single();

        if (error) {
            if (error.code === 'PGRST116') { // No data found
                return NextResponse.json(null);
            }
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (err) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
