import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function GET() {
    try {
        // 1. Fetch Total Committed Inventory from Deals (published deals only, or all deals?)
        // Let's assume all created deals represent committed inventory.
        const { data: deals, error: dealsError } = await supabaseAdmin
            .from('deals')
            .select('product1_qty, product2_qty, product3_qty');

        if (dealsError) throw dealsError;

        // 2. Fetch Total Sold/Pending from Submissions
        const { data: submissions, error: submissionsError } = await supabaseAdmin
            .from('submissions')
            .select(`
                status,
                submission_items (
                    product_type,
                    quantity
                )
            `)
            .neq('status', 'rejected'); // Exclude rejected submissions

        if (submissionsError) throw submissionsError;

        // Initialize Aggregates
        const inventory = {
            p1: { name: "Asset Prime", committed: 0, sold: 0, pending: 0, category: "High Volume" },
            p2: { name: "Asset Elite", committed: 0, sold: 0, pending: 0, category: "Premium" },
            p3: { name: "System Node", committed: 0, sold: 0, pending: 0, category: "Critical" }
        };

        // Sum Committed (from Deals)
        deals?.forEach(deal => {
            inventory.p1.committed += deal.product1_qty || 0;
            inventory.p2.committed += deal.product2_qty || 0;
            inventory.p3.committed += deal.product3_qty || 0;
        });

        // Sum Sold/Pending (from Submissions)
        submissions?.forEach(sub => {
            const isPending = sub.status === 'pending' || sub.status === 'flagged';
            // Note: sub.submission_items is an array because of the join
            const items = sub.submission_items as any[];

            items?.forEach(item => {
                const qty = item.quantity || 0;
                if (item.product_type === 1) {
                    if (isPending) inventory.p1.pending += qty;
                    else inventory.p1.sold += qty;
                } else if (item.product_type === 2) {
                    if (isPending) inventory.p2.pending += qty;
                    else inventory.p2.sold += qty;
                } else if (item.product_type === 3) {
                    if (isPending) inventory.p3.pending += qty;
                    else inventory.p3.sold += qty;
                }
            });
        });

        // Format Global for Frontend
        const global = [
            { product: inventory.p1.name, ...inventory.p1 },
            { product: inventory.p2.name, ...inventory.p2 },
            { product: inventory.p3.name, ...inventory.p3 }
        ];

        // 3. Fetch Team-Wise Inventory from the SQL View
        const { data: teamsData, error: teamsError } = await supabaseAdmin
            .from('market_inventory')
            .select('*');

        return NextResponse.json({
            global,
            teams: teamsData || []
        });

    } catch (err: any) {
        console.error("Inventory API Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
