-- Valentine's Sales Quest - Database Schema (Clean Install)

-- Drop existing views first to avoid dependency issues
DROP VIEW IF EXISTS leaderboard;
DROP VIEW IF EXISTS market_inventory;

-- Drop existing tables (if any) to ensure fresh schema
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS screenshots;
DROP TABLE IF EXISTS submission_items;
DROP TABLE IF EXISTS submissions;
DROP TABLE IF EXISTS deals;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS leaders;

-- 0. system_settings
CREATE TABLE IF NOT EXISTS system_settings (
  key text PRIMARY KEY,
  value jsonb,
  updated_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read for system settings (e.g. leaderboard visibility)
CREATE POLICY "Public read system settings" 
ON system_settings FOR SELECT 
TO authenticated, anon 
USING (true);

-- Initialize leaderboard visibility
INSERT INTO system_settings (key, value) 
VALUES ('leaderboard_visible', 'false'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 1. leaders
CREATE TABLE leaders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_name text NOT NULL,
  email text UNIQUE NOT NULL,
  status text CHECK (status IN ('pending', 'verified', 'blocked')) DEFAULT 'pending',
  created_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE leaders ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own profile (Critical for Context Loading)
CREATE POLICY "Users can view own leader profile" 
ON leaders FOR SELECT 
TO authenticated 
USING (email = auth.email());

-- 2. admins
CREATE TABLE admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Allow users to check if they are an admin
CREATE POLICY "Admins can view own admin status" 
ON admins FOR SELECT 
TO authenticated 
USING (email = auth.email());

-- 3. deals
CREATE TABLE deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  leader_id uuid UNIQUE REFERENCES leaders(id) ON DELETE CASCADE,
  product1_qty int DEFAULT 0,
  product1_cost int DEFAULT 0,
  product2_qty int DEFAULT 0,
  product2_cost int DEFAULT 0,
  product3_qty int DEFAULT 0,
  product3_cost int DEFAULT 0,
  committed_cost int DEFAULT 0,
  creative_notes text,
  published boolean DEFAULT false,
  created_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own deals
CREATE POLICY "Users can view own deals" 
ON deals FOR SELECT 
TO authenticated 
USING (leader_id IN (SELECT id FROM leaders WHERE email = auth.email()));

-- 4. submissions
CREATE TABLE submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  leader_id uuid REFERENCES leaders(id) ON DELETE CASCADE,
  claimed_amount int DEFAULT 0,
  payment_type text CHECK (payment_type IN ('cash', 'digital')),
  status text CHECK (status IN ('pending', 'flagged', 'approved', 'rejected')) DEFAULT 'pending',
  admin_comment text,
  reviewed_by uuid REFERENCES admins(id),
  reviewed_at timestamp WITH TIME ZONE,
  created_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own submissions
CREATE POLICY "Users can view own submissions" 
ON submissions FOR SELECT 
TO authenticated 
USING (leader_id IN (SELECT id FROM leaders WHERE email = auth.email()));

-- 5. submission_items
CREATE TABLE submission_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  product_type int, -- 1, 2, or 3
  quantity int,
  selling_price int
);

ALTER TABLE submission_items ENABLE ROW LEVEL SECURITY;

-- Allow users to view items related to their submissions
CREATE POLICY "Users can view own submission items" 
ON submission_items FOR SELECT 
TO authenticated 
USING (submission_id IN (
    SELECT id FROM submissions 
    WHERE leader_id IN (SELECT id FROM leaders WHERE email = auth.email())
));

-- 6. screenshots
CREATE TABLE screenshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  image_url text,
  image_hash text,
  ocr_amount int,
  flag_reason text,
  created_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE screenshots ENABLE ROW LEVEL SECURITY;

-- Allow users to view screenshots related to their submissions
CREATE POLICY "Users can view own screenshots" 
ON screenshots FOR SELECT 
TO authenticated 
USING (submission_id IN (
    SELECT id FROM submissions 
    WHERE leader_id IN (SELECT id FROM leaders WHERE email = auth.email())
));

-- 7. audit_logs
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES admins(id),
  action text,
  target_type text,
  target_id uuid,
  created_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- No public access policies for audit logs (Admin only via Service Role)

-- SQL View: Market Inventory
CREATE VIEW market_inventory AS
WITH committed AS (
  SELECT 
    leader_id,
    SUM(product1_qty) as p1_total,
    SUM(product2_qty) as p2_total,
    SUM(product3_qty) as p3_total
  FROM deals
  GROUP BY leader_id
),
sold AS (
  SELECT 
    s.leader_id,
    SUM(CASE WHEN si.product_type = 1 THEN si.quantity ELSE 0 END) as p1_sold,
    SUM(CASE WHEN si.product_type = 2 THEN si.quantity ELSE 0 END) as p2_sold,
    SUM(CASE WHEN si.product_type = 3 THEN si.quantity ELSE 0 END) as p3_sold
  FROM submissions s
  JOIN submission_items si ON s.id = si.submission_id
  WHERE s.status IN ('pending', 'approved', 'flagged')
  GROUP BY s.leader_id
)
SELECT 
  l.id as leader_id,
  l.team_name,
  COALESCE(c.p1_total, 0) - COALESCE(s.p1_sold, 0) as p1_remaining,
  COALESCE(c.p2_total, 0) - COALESCE(s.p2_sold, 0) as p2_remaining,
  COALESCE(c.p3_total, 0) - COALESCE(s.p3_sold, 0) as p3_remaining
FROM leaders l
LEFT JOIN committed c ON l.id = c.leader_id
LEFT JOIN sold s ON l.id = s.leader_id;

-- SQL View: Leaderboard
CREATE OR REPLACE VIEW leaderboard AS
WITH revenue AS (
  SELECT 
    s.leader_id,
    SUM(si.quantity * si.selling_price) as total_revenue
  FROM submissions s
  JOIN submission_items si ON s.id = si.submission_id
  WHERE s.status = 'approved'
  GROUP BY s.leader_id
),
costs AS (
  SELECT 
    leader_id,
    CASE WHEN published = true THEN committed_cost ELSE 0 END as committed_cost
  FROM deals
)
SELECT 
  l.id as leader_id,
  l.team_name,
  COALESCE(r.total_revenue, 0) as total_approved_revenue,
  COALESCE(c.committed_cost, 0) as committed_cost,
  COALESCE(r.total_revenue, 0) - COALESCE(c.committed_cost, 0) as profit
FROM leaders l
LEFT JOIN revenue r ON l.id = r.leader_id
LEFT JOIN costs c ON l.id = c.leader_id
ORDER BY profit DESC;
