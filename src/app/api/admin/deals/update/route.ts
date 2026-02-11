import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { id, leader_id, p1_qty, p1_cost, p2_qty, p2_cost, p3_qty, p3_cost } = body;

        if (!leader_id) {
            return NextResponse.json({ error: 'Missing leader_id' }, { status: 400 });
        }

        const committed_cost = (p1_qty * p1_cost) + (p2_qty * p2_cost) + (p3_qty * p3_cost);

        const dealData = {
            leader_id,
            product1_qty: p1_qty || 0,
            product1_cost: p1_cost || 0,
            product2_qty: p2_qty || 0,
            product2_cost: p2_cost || 0,
            product3_qty: p3_qty || 0,
            product3_cost: p3_cost || 0,
            committed_cost
        };

        const { data, error } = await supabaseAdmin
            .from('deals')
            .upsert(dealData, { onConflict: 'leader_id' })
            .select()
            .single();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // Log the audit
        await supabaseAdmin.from('audit_logs').insert({
            action: 'update_deal',
            target_type: 'deal',
            target_id: data.id,
            admin_id: null // System/Mock admin or you can pass admin_id in header
        });

        return NextResponse.json({ success: true, deal: data });

    } catch (err: any) {
        console.error("Deal update error:", err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
