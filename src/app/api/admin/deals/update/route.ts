import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function POST(request: Request) {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const body = await request.json();
        const { leader_id, products } = body;

        if (!leader_id || !products || !Array.isArray(products)) {
            return NextResponse.json({ error: 'Missing leader_id or products' }, { status: 400 });
        }

        const committed_cost = products.reduce((sum: number, p: any) => sum + (p.qty * p.cost), 0);

        // 1. Get or Create Deal
        const { data: deal, error: dealError } = await supabaseAdmin
            .from('deals')
            .upsert({
                leader_id,
                committed_cost,
                published: true
            }, { onConflict: 'leader_id' })
            .select()
            .single();

        if (dealError) {
            return NextResponse.json({ error: dealError.message }, { status: 500 });
        }

        // 2. Sync Deal Products
        // Delete existing and re-insert (simple way to sync)
        const { error: deleteError } = await supabaseAdmin
            .from('deal_products')
            .delete()
            .eq('deal_id', deal.id);

        if (deleteError) {
            return NextResponse.json({ error: deleteError.message }, { status: 500 });
        }

        const productsToInsert = products.map((p: any) => ({
            deal_id: deal.id,
            product_name: p.name,
            quantity: p.qty,
            cost: p.cost
        }));

        const { error: insertError } = await supabaseAdmin
            .from('deal_products')
            .insert(productsToInsert);

        if (insertError) {
            return NextResponse.json({ error: insertError.message }, { status: 500 });
        }

        // 3. Log the audit
        await supabaseAdmin.from('audit_logs').insert({
            action: 'update_deal_dynamic',
            target_type: 'deal',
            target_id: deal.id
        });

        // Fetch updated deal with products for return
        const { data: updatedDeal } = await supabaseAdmin
            .from('deals')
            .select('*, products:deal_products(*)')
            .eq('id', deal.id)
            .single();

        return NextResponse.json({ success: true, deal: updatedDeal });

    } catch (err: any) {
        console.error("Deal update error:", err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
