import { supabaseAdmin } from './src/utils/supabase/admin';

async function checkPending() {
    const { data, count } = await supabaseAdmin
        .from('submissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

    console.log(`CURRENT PENDING COUNT: ${count}`);
}

checkPending();
