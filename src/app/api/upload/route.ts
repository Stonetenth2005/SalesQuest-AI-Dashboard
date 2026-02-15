import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import { requireAuth, isErrorResponse } from '@/utils/auth';

export async function POST(request: Request) {
    const authResult = await requireAuth();
    if (isErrorResponse(authResult)) return authResult;

    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const path = formData.get('path') as string || 'uploads';

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // 1. Ensure 'proofs' bucket exists
        const { data: buckets } = await supabaseAdmin.storage.listBuckets();
        const proofBucket = buckets?.find(b => b.name === 'proofs');

        if (!proofBucket) {
            await supabaseAdmin.storage.createBucket('proofs', { public: true });
        }

        // 2. Convert File to Buffer for upload
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // 3. Upload File via Admin (Bypasses RLS)
        const { data, error } = await supabaseAdmin.storage
            .from('proofs')
            .upload(path, buffer, {
                contentType: file.type,
                upsert: true
            });

        if (error) {
            throw error;
        }

        // 4. Get Public URL
        const { data: { publicUrl } } = supabaseAdmin.storage
            .from('proofs')
            .getPublicUrl(path);

        // 5. Generate a cryptographic SHA-256 hash for bulletproof deduplication
        const crypto = await import('crypto');
        const hash = crypto.createHash('sha256').update(buffer).digest('hex');

        return NextResponse.json({ publicUrl, hash });

    } catch (err: any) {
        console.error("Upload error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
