import { createSupabaseServer } from '@/utils/supabase/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    const errorParam = requestUrl.searchParams.get('error');
    const errorDescription = requestUrl.searchParams.get('error_description');

    // 1. Handle OAuth provider errors explicitly
    if (errorParam) {
        console.error("Google OAuth Error:", errorParam, errorDescription);
        return NextResponse.redirect(`${requestUrl.origin}/login?error=auth_failed`);
    }

    if (!code) {
        console.error("Auth Callback Error: No 'code' parameter received.");
        return NextResponse.redirect(`${requestUrl.origin}/login?error=auth_failed`);
    }

    try {
        const supabase = await createSupabaseServer();

        // 2. Exchange code for session
        const { data: exchange, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

        if (exchangeError) {
            console.error("Supabase Token Exchange Error:", exchangeError.message);
            return NextResponse.redirect(`${requestUrl.origin}/login?error=exchange_failed`);
        }

        if (!exchange.user || !exchange.user.email) {
            console.error("Auth Callback Error: User or Email missing in session exchange.");
            return NextResponse.redirect(`${requestUrl.origin}/login?error=auth_failed`);
        }

        const normalizedEmail = exchange.user.email.toLowerCase();
        console.log(`[Auth] Verifying access for: ${normalizedEmail}`);

        // 3. Admin Check
        const { data: admin } = await supabaseAdmin
            .from('admins')
            .select('id')
            .or(`email.ilike.${normalizedEmail},id.eq.${exchange.user.id}`)
            .maybeSingle();

        if (admin) {
            console.log(`[Auth] Admin authorized: ${normalizedEmail} (UID: ${exchange.user.id})`);
            return NextResponse.redirect(`${requestUrl.origin}/admin`);
        }

        // 4. Leader Check
        const { data: leader } = await supabaseAdmin
            .from('leaders')
            .select('id')
            .or(`email.ilike.${normalizedEmail},id.eq.${exchange.user.id}`)
            .maybeSingle();

        if (leader) {
            console.log(`[Auth] Leader authorized: ${normalizedEmail} (UID: ${exchange.user.id})`);
            return NextResponse.redirect(`${requestUrl.origin}/`);
        }

        // 5. Spectator Check
        const { data: spectator } = await supabaseAdmin
            .from('spectators')
            .select('email')
            .ilike('email', normalizedEmail)
            .maybeSingle();

        if (spectator) {
            console.log(`[Auth] Spectator authorized: ${normalizedEmail} (UID: ${exchange.user.id})`);
            return NextResponse.redirect(`${requestUrl.origin}/spectator`);
        }

        // 5. Unauthorized
        console.warn(`[Auth] Unauthorized access attempt: ${normalizedEmail}`);
        await supabase.auth.signOut();
        return NextResponse.redirect(`${requestUrl.origin}/login?error=unauthorized`);

    } catch (err: any) {
        console.error("Auth Callback Unhandled Exception:", err);
        return NextResponse.redirect(`${requestUrl.origin}/login?error=auth_failed`);
    }
}
