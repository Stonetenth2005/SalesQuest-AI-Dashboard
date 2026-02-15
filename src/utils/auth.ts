import { NextResponse } from 'next/server';
import { createSupabaseServer } from '@/utils/supabase/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export interface AuthUser {
    id: string;
    email: string;
    role: 'admin' | 'leader' | 'spectator';
    leaderId?: string;
    adminId?: string;
}

/**
 * Authenticates the current user and returns their information
 * @returns AuthUser object or null if not authenticated
 */
export async function authenticateUser(): Promise<AuthUser | null> {
    const supabase = await createSupabaseServer();

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return null;
    }

    // Check if user is an admin
    const { data: admin } = await supabaseAdmin
        .from('admins')
        .select('id')
        .eq('email', user.email)
        .single();

    if (admin) {
        return {
            id: user.id,
            email: user.email!,
            role: 'admin',
            adminId: admin.id
        };
    }

    // Check if user is a leader
    const { data: leader } = await supabaseAdmin
        .from('leaders')
        .select('id, status')
        .eq('email', user.email)
        .single();

    if (leader) {
        return {
            id: user.id,
            email: user.email!,
            role: 'leader',
            leaderId: leader.id
        };
    }

    // Default to spectator
    return {
        id: user.id,
        email: user.email!,
        role: 'spectator'
    };
}

/**
 * Middleware to require authentication
 * Returns 401 if not authenticated
 */
export async function requireAuth(): Promise<AuthUser | NextResponse> {
    const user = await authenticateUser();

    if (!user) {
        return NextResponse.json(
            { error: 'Unauthorized: Authentication required' },
            { status: 401 }
        );
    }

    return user;
}

/**
 * Middleware to require admin role
 * Returns 401 if not authenticated, 403 if not admin
 */
export async function requireAdmin(): Promise<AuthUser | NextResponse> {
    const user = await authenticateUser();

    if (!user) {
        return NextResponse.json(
            { error: 'Unauthorized: Authentication required' },
            { status: 401 }
        );
    }

    if (user.role !== 'admin') {
        return NextResponse.json(
            { error: 'Forbidden: Admin access required' },
            { status: 403 }
        );
    }

    return user;
}

/**
 * Middleware to require leader role
 * Returns 401 if not authenticated, 403 if not leader
 */
export async function requireLeader(): Promise<AuthUser | NextResponse> {
    const user = await authenticateUser();

    if (!user) {
        return NextResponse.json(
            { error: 'Unauthorized: Authentication required' },
            { status: 401 }
        );
    }

    if (user.role !== 'leader') {
        return NextResponse.json(
            { error: 'Forbidden: Leader access required' },
            { status: 403 }
        );
    }

    return user;
}

/**
 * Helper to check if response is an error response
 */
export function isErrorResponse(value: any): value is NextResponse {
    return value instanceof NextResponse;
}
