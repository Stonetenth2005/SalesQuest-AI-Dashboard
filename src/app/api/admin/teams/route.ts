import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAuth, requireAdmin } from '@/utils/auth';

export async function GET() {
    // Require authentication
    const authResult = await requireAuth();
    if (authResult instanceof NextResponse) return authResult;

    try {

        // 1. Fetch Leaders
        const { data: leaders, error: leadersError } = await supabaseAdmin
            .from('leaders')
            .select('*')
            .order('team_name', { ascending: true });

        if (leadersError) throw leadersError;

        // 2. Fetch Supporting Data in Parallel
        const [dealsRes, inventoryRes, leaderboardRes, dealProductsRes] = await Promise.all([
            supabaseAdmin.from('deals').select('*'),
            supabaseAdmin.from('market_inventory').select('*'),
            supabaseAdmin.from('leaderboard').select('*'),
            supabaseAdmin.from('deal_products').select('*')
        ]);

        if (dealsRes.error) console.error("Deals fetch error:", dealsRes.error);
        if (inventoryRes.error) console.error("Inventory fetch error:", inventoryRes.error);
        if (leaderboardRes.error) console.error("Leaderboard fetch error:", leaderboardRes.error);
        if (dealProductsRes.error) console.error("Deal Products fetch error:", dealProductsRes.error);

        // 3. Merge Data
        const flattened = (leaders || []).map((leader: any) => {
            const deal = dealsRes.data?.find(d => d.leader_id === leader.id) || null;
            const teamInventory = inventoryRes.data?.filter(i => i.leader_id === leader.id) || [];
            const perf = leaderboardRes.data?.find(p => p.leader_id === leader.id) || { total_approved_revenue: 0, committed_cost: 0, profit: 0 };
            const products = dealProductsRes.data?.filter(dp => dp.deal_id === deal?.id) || [];

            return {
                ...leader,
                deal: deal ? { ...deal, products } : null,
                performance: perf,
                inventory: teamInventory
            };
        });

        return NextResponse.json(flattened);
    } catch (err: any) {
        console.error("[TEAMS_API] Crash:", err);
        return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (authResult instanceof NextResponse) return authResult;

    try {
        const { id, status } = await request.json();

        if (!id || !status) {
            return NextResponse.json({ error: 'Missing id or status' }, { status: 400 });
        }

        const { data, error } = await supabaseAdmin
            .from('leaders')
            .update({ status })
            .eq('id', id)
            .select();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // 2. Log Action
        await supabaseAdmin.from('audit_logs').insert({
            action: status === 'blocked' ? 'leader_blocked' : 'leader_verified',
            target_type: 'leader',
            target_id: id
        });

        return NextResponse.json(data[0]);
    } catch (err) {
        console.error("Team update error:", err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
