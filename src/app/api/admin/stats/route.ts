import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function GET() {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    try {
        // 1. Total Teams
        const { count: teamCount, error: teamsError } = await supabaseAdmin
            .from('leaders')
            .select('*', { count: 'exact', head: true });

        // 2. Deals Created
        const { count: dealCount, error: dealsError } = await supabaseAdmin
            .from('deals')
            .select('*', { count: 'exact', head: true });

        // 3. Pending Review
        const { count: pendingCount, error: pendingError } = await supabaseAdmin
            .from('submissions')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'pending');

        // 4. Flagged
        const { count: flaggedCount, error: flaggedError } = await supabaseAdmin
            .from('submissions')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'flagged');

        // 5. Total Revenue (Approved)
        const { data: revenueData, error: revenueError } = await supabaseAdmin
            .from('submissions')
            .select(`
                id,
                status,
                submission_items (quantity, selling_price)
            `)
            .eq('status', 'approved');

        let totalRevenue = 0;
        if (revenueData) {
            revenueData.forEach((sub: any) => {
                sub.submission_items?.forEach((item: any) => {
                    totalRevenue += (item.quantity * item.selling_price);
                });
            });
        }

        // 6. Leaderboard Visibility
        const { data: settings } = await supabaseAdmin
            .from('system_settings')
            .select('value')
            .eq('key', 'leaderboard_visible')
            .maybeSingle();

        if (teamsError || dealsError || pendingError || flaggedError || revenueError) {
            return NextResponse.json({ error: 'Failed to fetch some stats' }, { status: 500 });
        }

        return NextResponse.json({
            totalTeams: teamCount || 0,
            dealsCreated: dealCount || 0,
            flagged: (pendingCount || 0) + (flaggedCount || 0),
            totalRevenue: totalRevenue,
            isLeaderboardVisible: settings?.value === true || settings?.value === "true"
        });
    } catch (err: any) {
        console.error("Stats API error:", err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
