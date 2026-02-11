-- 1. Create the 'proofs' bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('proofs', 'proofs', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Enable RLS on storage.objects (if not already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Allow Authenticated Users to UPLOAD (INSERT) files to 'proofs' bucket
-- This allows any logged-in user to upload a file.
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'proofs' );

-- 4. Policy: Allow Public to VIEW (SELECT) files in 'proofs' bucket
-- Since we are using getPublicUrl, the objects need to be publicly accessible or at least accessible to the app.
-- Setting it to public for simplicity in this context.
DROP POLICY IF EXISTS "Allow public viewing" ON storage.objects;
CREATE POLICY "Allow public viewing"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'proofs' );

-- 5. Policy: Allow Authenticated Users to UPDATE/DELETE their own files (Optional but good)
-- Assuming the file path contains the user's ID or similar, but for now we'll skip complex checks 
-- and just allow them to insert.
