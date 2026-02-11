import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { leader_id, products, creative_notes } = body;

        if (!leader_id || !products || !Array.isArray(products)) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Map products array to schema fields
        const product1 = products.find(p => p.type === 1) || { qty: 0, cost: 0 };
        const product2 = products.find(p => p.type === 2) || { qty: 0, cost: 0 };
        const product3 = products.find(p => p.type === 3) || { qty: 0, cost: 0 };

        // Compute committed_cost
        const committed_cost = (product1.qty * product1.cost) +
            (product2.qty * product2.cost) +
            (product3.qty * product3.cost);

        const { data, error } = await supabaseAdmin
            .from('deals')
            .insert({
                leader_id,
                product1_qty: product1.qty,
                product1_cost: product1.cost,
                product2_qty: product2.qty,
                product2_cost: product2.cost,
                product3_qty: product3.qty,
                product3_cost: product3.cost,
                committed_cost,
                creative_notes,
                published: true // Default to published for now as per logic "Insert immutable deal record"
            })
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                return NextResponse.json({ error: 'Deal already exists for this leader' }, { status: 409 });
            }
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);
    } catch (err) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
