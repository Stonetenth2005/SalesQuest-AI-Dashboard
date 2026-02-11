import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function GET() {
    try {
        // 1. Fetch Leaders
        const { data: leaders, error: leadersError } = await supabaseAdmin
            .from('leaders')
            .select('*')
            .order('team_name', { ascending: true });

        if (leadersError) throw leadersError;

        // 2. Fetch Supporting Data in Parallel
        const [dealsRes, inventoryRes, leaderboardRes] = await Promise.all([
            supabaseAdmin.from('deals').select('*'),
            supabaseAdmin.from('market_inventory').select('*'),
            supabaseAdmin.from('leaderboard').select('*')
        ]);

        if (dealsRes.error) console.error("Deals fetch error:", dealsRes.error);
        if (inventoryRes.error) console.error("Inventory fetch error:", inventoryRes.error);
        if (leaderboardRes.error) console.error("Leaderboard fetch error:", leaderboardRes.error);

        // 3. Merge Data
        const flattened = (leaders || []).map((leader: any) => {
            const deal = dealsRes.data?.find(d => d.leader_id === leader.id) || null;
            const inv = inventoryRes.data?.find(i => i.leader_id === leader.id) || {};
            const perf = leaderboardRes.data?.find(p => p.leader_id === leader.id) || { total_approved_revenue: 0, committed_cost: 0, profit: 0 };

            return {
                ...leader,
                deal,
                performance: perf,
                p1_remaining: inv.p1_remaining || 0,
                p2_remaining: inv.p2_remaining || 0,
                p3_remaining: inv.p3_remaining || 0
            };
        });

        return NextResponse.json(flattened);
    } catch (err: any) {
        console.error("[TEAMS_API] Crash:", err);
        return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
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
