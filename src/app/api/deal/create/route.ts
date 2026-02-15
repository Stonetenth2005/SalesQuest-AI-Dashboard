import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function POST(request: Request) {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const body = await request.json();
        const { leader_id, products, creative_notes } = body;

        if (!leader_id || !products || !Array.isArray(products)) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Compute total committed cost
        const committed_cost = products.reduce((sum: number, p: any) => sum + (p.qty * p.cost), 0);

        // 1. Insert Deal Header
        // We set legacy columns to 0 or ignore them. We rely on deal_products table now.
        const { data: deal, error: dealError } = await supabaseAdmin
            .from('deals')
            .insert({
                leader_id,
                // product1_qty: 0... (Legacy columns can be omitted if nullable/default 0, which they are)
                committed_cost,
                creative_notes,
                published: true
            })
            .select()
            .single();

        if (dealError) {
            if (dealError.code === '23505') {
                return NextResponse.json({ error: 'Deal already exists for this leader' }, { status: 409 });
            }
            return NextResponse.json({ error: dealError.message }, { status: 500 });
        }

        // 2. Insert Deal Products
        const dealProducts = products.map((p: any) => ({
            deal_id: deal.id,
            product_name: p.name,
            quantity: p.qty,
            cost: p.cost
        }));

        const { data: insertedProducts, error: itemsError } = await supabaseAdmin
            .from('deal_products')
            .insert(dealProducts)
            .select();

        if (itemsError) {
            // Clean up if items fail? Or just return error. 
            // Ideally we should transaction this, but Supabase HTTP Client doesn't support transactions easily on client side without rpc.
            // We'll return error but the deal header is created.
            console.error("Failed to insert products:", itemsError);
            return NextResponse.json({ error: "Failed to create deal items: " + itemsError.message }, { status: 500 });
        }

        // Return combined data
        return NextResponse.json({
            ...deal,
            products: insertedProducts
        });

    } catch (err: any) {
        console.error("Deal creation error:", err);
        return NextResponse.json({ error: 'Internal Server Error: ' + err.message }, { status: 500 });
    }
}
