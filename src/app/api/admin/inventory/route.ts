import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function GET() {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        // 1. Fetch Total Committed Inventory from Deal Products
        const { data: committedItems, error: committedError } = await supabaseAdmin
            .from('deal_products')
            .select('product_name, quantity');

        if (committedError) throw committedError;

        // 2. Fetch Total Sold/Pending from Submissions
        const { data: submissions, error: submissionsError } = await supabaseAdmin
            .from('submissions')
            .select(`
                status,
                submission_items (
                    product_name,
                    quantity
                )
            `)
            .neq('status', 'rejected');

        if (submissionsError) throw submissionsError;

        // Inventory Map: { [product_name]: { committed: 0, sold: 0, pending: 0 } }
        const inventoryMap: Record<string, any> = {};

        // Sum Committed
        committedItems?.forEach(item => {
            if (!inventoryMap[item.product_name]) {
                inventoryMap[item.product_name] = { committed: 0, sold: 0, pending: 0 };
            }
            inventoryMap[item.product_name].committed += item.quantity || 0;
        });

        // Sum Sold/Pending
        submissions?.forEach(sub => {
            const isPending = sub.status === 'pending' || sub.status === 'flagged';
            const items = sub.submission_items as any[];

            items?.forEach(item => {
                if (!item.product_name) return;
                if (!inventoryMap[item.product_name]) {
                    inventoryMap[item.product_name] = { committed: 0, sold: 0, pending: 0 };
                }
                const qty = item.quantity || 0;
                if (isPending) inventoryMap[item.product_name].pending += qty;
                else inventoryMap[item.product_name].sold += qty;
            });
        });

        // Format Global for Frontend
        const global = Object.entries(inventoryMap).map(([name, stats]) => ({
            product: name,
            name: name,
            committed: stats.committed,
            sold: stats.sold,
            pending: stats.pending,
            category: "Dynamic Asset"
        }));

        // 3. Fetch Team-Wise Inventory from the SQL View
        const { data: teamsData, error: teamsError } = await supabaseAdmin
            .from('market_inventory')
            .select('*');

        if (teamsError) throw teamsError;

        return NextResponse.json({
            global,
            teams: teamsData || []
        });

    } catch (err: any) {
        console.error("Admin Inventory API Error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
