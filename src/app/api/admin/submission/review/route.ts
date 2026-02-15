import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAdmin, isErrorResponse } from '@/utils/auth';

export async function POST(request: Request) {
    // Require admin authentication
    const authResult = await requireAdmin();
    if (isErrorResponse(authResult)) return authResult;

    // Use the authenticated admin's ID instead of trusting the request
    const authenticatedAdminId = authResult.adminId;

    try {
        const body = await request.json();
        const { submission_id, action, comment } = body;

        if (!submission_id || !action) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        if (!['approve', 'reject', 'flag'].includes(action)) {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        // Determine status from action
        const statusMap: Record<string, string> = {
            approve: 'approved',
            reject: 'rejected',
            flag: 'flagged'
        };
        const newStatus = statusMap[action];

        // Use a transaction-like approach or check current status
        const { data: currentSubmission, error: fetchError } = await supabaseAdmin
            .from('submissions')
            .select('status')
            .eq('id', submission_id)
            .single();

        if (fetchError || !currentSubmission) {
            return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
        }

        // Allow re-reviewing to support overriding auto-approvals

        // 1. Update submission status
        // Note: For dev/demo, we skip setting reviewed_by if it's the mock ID to avoid FK errors
        const isMockAdmin = authenticatedAdminId === "77777777-7777-7777-7777-777777777777";

        const updateData: any = {
            status: newStatus,
            admin_comment: comment,
            reviewed_at: new Date().toISOString()
        };

        if (!isMockAdmin) {
            updateData.reviewed_by = authenticatedAdminId;
        }

        const { data: updatedSubmission, error: updateError } = await supabaseAdmin
            .from('submissions')
            .update(updateData)
            .eq('id', submission_id)
            .select()
            .single();

        if (updateError) {
            return NextResponse.json({ error: updateError.message }, { status: 500 });
        }

        // 2. Write Audit Log (Safe insert even if admin_id is mock, as long as target_id is valid)
        // If audit_logs also has FK, we skip it for mock admin
        const { error: auditError } = await supabaseAdmin
            .from('audit_logs')
            .insert({
                admin_id: isMockAdmin ? null : authenticatedAdminId,
                action: `submission_${action}`,
                target_type: 'submission',
                target_id: submission_id
            });

        if (auditError) {
            console.error('Audit log error:', auditError);
        }

        return NextResponse.json(updatedSubmission);
    } catch (err) {
        console.error('Admin review error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
