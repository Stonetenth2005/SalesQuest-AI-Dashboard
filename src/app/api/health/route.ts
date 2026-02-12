import { NextResponse } from 'next/server';

export async function GET() {
    return NextResponse.json({
        status: 'alive',
        time: new Date().toISOString(),
        env: {
            hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
            hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY
        }
    });
}
