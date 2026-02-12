import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const leader_id = searchParams.get('leader_id');

        if (!leader_id) {
            return NextResponse.json({ error: 'Missing leader_id' }, { status: 400 });
        }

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
            .eq('leader_id', leader_id)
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
