-- Ensure system_settings table exists and is populated
CREATE TABLE IF NOT EXISTS system_settings (
    key text PRIMARY KEY,
    value jsonb,
    updated_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read
DROP POLICY IF EXISTS "Public read system settings" ON system_settings;
CREATE POLICY "Public read system settings" 
ON system_settings FOR SELECT 
TO authenticated, anon 
USING (true);

-- Ensure default value exists
INSERT INTO system_settings (key, value) 
VALUES ('leaderboard_visible', 'false'::jsonb)
ON CONFLICT (key) DO NOTHING;
