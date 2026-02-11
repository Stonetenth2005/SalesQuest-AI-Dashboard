-- Enable RLS on all tables
ALTER TABLE leaders ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE screenshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- 1. Leaders Table Policies
-- Allow users to read their own profile (Critical for Context Loading)
CREATE POLICY "Users can view own leader profile" 
ON leaders FOR SELECT 
TO authenticated 
USING (email = auth.email());

-- Allow admins (service role) full access is implicit, but for client-side admin checks:
-- If you access leaders via client-side code in admin panel, you need this.
-- However, admin panel uses API routes (Service Role), so this is sufficient.


-- 2. Admins Table Policies
-- Allow users to check if they are an admin (Critical for Middleware Protection)
CREATE POLICY "Admins can view own admin status" 
ON admins FOR SELECT 
TO authenticated 
USING (email = auth.email());


-- 3. Deals Table Policies
-- Allow users to read their own deals (Used in DealContext)
CREATE POLICY "Users can view own deals" 
ON deals FOR SELECT 
TO authenticated 
USING (leader_id IN (SELECT id FROM leaders WHERE email = auth.email()));

-- Allow users to create their own deals (Used in VendorDealModal via API, but good to have)
-- Note: The API uses Service Role, so this policy is technically redundant for the API 
-- but GOOD for security if you ever switch to client-side creation.
CREATE POLICY "Users can create own deals" 
ON deals FOR INSERT 
TO authenticated 
WITH CHECK (leader_id IN (SELECT id FROM leaders WHERE email = auth.email()));


-- 4. Submissions Table Policies
-- Allow users to view their own submissions (Used in SalesStatus component?)
CREATE POLICY "Users can view own submissions" 
ON submissions FOR SELECT 
TO authenticated 
USING (leader_id IN (SELECT id FROM leaders WHERE email = auth.email()));


-- 5. System Settings (Public Read for Config)
-- Allow everyone to read settings like 'leaderboard_visible'
CREATE POLICY "Public read system settings" 
ON system_settings FOR SELECT 
TO authenticated, anon 
USING (true);


-- 6. Storage Policies (Already defined in storage_policy.sql, but confirming bucket access)
-- Ensure 'proofs' bucket is public for reading
INSERT INTO storage.buckets (id, name, public) 
VALUES ('proofs', 'proofs', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "Authenticated users can upload proofs" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'proofs');

CREATE POLICY "Public can view proofs" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'proofs');
