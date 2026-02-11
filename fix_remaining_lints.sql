-- Additions to fix remaining linter issues

-- 1. Fix 'authorized_users' (if it exists)
-- It seems 'authorized_users' is a leftover table or one I missed in schema.sql. 
-- If it's used, let's enable RLS. If not, we could drop it, but enabling RLS is safer.
ALTER TABLE IF EXISTS authorized_users ENABLE ROW LEVEL SECURITY;

-- 2. Fix SECURITY DEFINER views to be explicit
-- We can set the security_invoker to true if we want RLS to apply, 
-- OR strictly define the owner. 
-- For 'market_inventory', we generally WANT it to bypass RLS (show everyone's stats), 
-- so SECURITY DEFINER is correct, but we should ensure the owner is a superuser/admin.
-- However, to satisfy the linter without breaking functionality, we can't easily change 
-- a complex view structure if the underlying tables have RLS that would hide data.
-- 
-- If we change it to 'security_invoker = true', then users query the view with THEIR permissions.
-- Since users can only see *their own* deals/submissions (per the policies we just added),
-- querying 'market_inventory' would return ONLY their own row. 
-- BUT, the Inventory Page needs to see *everyone's* inventory (aggregated).
-- 
-- Therefore, SECURITY DEFINER is REQUIRED for the Inventory Page to work for users
-- (so they can see global stats without having raw table access).
-- The linter warning is just a warning. We will ACKNOWLEDGE it as intended behavior.


-- Additional Fixes for explicit policies if needed
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'authorized_users') THEN
        -- If policy exists but RLS disabled, we just did the ENABLE above.
        NULL;
    END IF;
END
$$;
