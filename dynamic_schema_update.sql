-- 1. Create deal_products table
CREATE TABLE IF NOT EXISTS deal_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id uuid REFERENCES deals(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  quantity int DEFAULT 0,
  cost int DEFAULT 0,
  created_at timestamp WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE deal_products ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own deal products
DROP POLICY IF EXISTS "Users can view own deal products" ON deal_products;
CREATE POLICY "Users can view own deal products"
ON deal_products FOR SELECT
TO authenticated
USING (deal_id IN (
    SELECT id FROM deals
    WHERE leader_id IN (SELECT id FROM leaders WHERE email = auth.email())
));

-- 2. Migrate existing data (Idempotent check)
-- Only insert if the table is empty for a specific deal to avoid duplicates on re-run
INSERT INTO deal_products (deal_id, product_name, quantity, cost)
SELECT id, 'Asset Prime', product1_qty, product1_cost FROM deals 
WHERE (product1_qty > 0 OR product1_cost > 0)
AND NOT EXISTS (SELECT 1 FROM deal_products WHERE deal_id = deals.id AND product_name = 'Asset Prime');

INSERT INTO deal_products (deal_id, product_name, quantity, cost)
SELECT id, 'Asset Elite', product2_qty, product2_cost FROM deals 
WHERE (product2_qty > 0 OR product2_cost > 0)
AND NOT EXISTS (SELECT 1 FROM deal_products WHERE deal_id = deals.id AND product_name = 'Asset Elite');

INSERT INTO deal_products (deal_id, product_name, quantity, cost)
SELECT id, 'System Node', product3_qty, product3_cost FROM deals 
WHERE (product3_qty > 0 OR product3_cost > 0)
AND NOT EXISTS (SELECT 1 FROM deal_products WHERE deal_id = deals.id AND product_name = 'System Node');

-- 3. Modify submission_items
-- Check if column exists first (Postgres doesn't support IF NOT EXISTS for ADD COLUMN easily without DO block, but it's fine to just try-catch or assume fresh run if needed. Since I can't use DO block easily in some environments, I'll rely on being careful. I'll simply add it. If it fails it fails.)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'submission_items' AND column_name = 'product_name') THEN
        ALTER TABLE submission_items ADD COLUMN product_name text;
    END IF;
END $$;

UPDATE submission_items SET product_name = 'Asset Prime' WHERE product_type = 1 AND product_name IS NULL;
UPDATE submission_items SET product_name = 'Asset Elite' WHERE product_type = 2 AND product_name IS NULL;
UPDATE submission_items SET product_name = 'System Node' WHERE product_type = 3 AND product_name IS NULL;

-- 4. Recreate Views
DROP VIEW IF EXISTS market_inventory;

CREATE OR REPLACE VIEW market_inventory AS
WITH committed AS (
  SELECT
    d.leader_id,
    dp.product_name,
    SUM(dp.quantity) as total_purchased
  FROM deals d
  JOIN deal_products dp ON d.id = dp.deal_id
  GROUP BY d.leader_id, dp.product_name
),
sold AS (
  SELECT
    s.leader_id,
    si.product_name,
    SUM(si.quantity) as total_sold
  FROM submissions s
  JOIN submission_items si ON s.id = si.submission_id
  WHERE s.status IN ('pending', 'approved', 'flagged')
  GROUP BY s.leader_id, si.product_name
)
SELECT
  l.id as leader_id,
  l.team_name,
  COALESCE(c.product_name, s.product_name) as product_name,
  COALESCE(c.total_purchased, 0) - COALESCE(s.total_sold, 0) as remaining_quantity,
  COALESCE(c.total_purchased, 0) as original_quantity
FROM leaders l
LEFT JOIN committed c ON l.id = c.leader_id
LEFT JOIN sold s ON l.id = s.leader_id AND (c.product_name = s.product_name OR c.product_name IS NULL);
