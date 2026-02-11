import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const leader_id = searchParams.get('leader_id');

    if (!leader_id) {
      return NextResponse.json({ error: 'Missing leader_id' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('submissions')
      .select(`
        *,
        submission_items (*),
        screenshots (*)
      `)
      .eq('leader_id', leader_id)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
