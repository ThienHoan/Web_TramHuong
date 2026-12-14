-- Follow-up to docs/ketqua.md (prod-rls-audit run of 14/12/2026).
-- Run in Supabase SQL Editor. Safe to run more than once.

-- 1) products_with_discounts is a plain view: it runs with the owner's rights,
--    so it skips RLS and lets anon read EVERY product, including hidden/draft
--    ones (is_active = false). The app does not use this view.
--    security_invoker makes it obey the RLS of products for the caller.
ALTER VIEW public.products_with_discounts SET (security_invoker = true);

-- 2) vouchers: RLS is on with no policy, so clients already read nothing.
--    Remove the leftover grants so it stays closed even if a policy is added by mistake.
REVOKE ALL ON public.vouchers FROM anon, authenticated;

-- 3) The audit truncated the policy "view_order_items". Print it in full and
--    send the result back: if the users sub-query has no WHERE users.id = auth.uid(),
--    every logged-in customer can read all order items of other customers.
SELECT policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'order_items';

-- 4) Check: list columns customers can write when inserting reviews directly
--    (policy "Users can create their own reviews" bypasses the API).
SELECT column_name
FROM information_schema.column_privileges
WHERE table_schema = 'public' AND table_name = 'reviews'
  AND grantee = 'authenticated' AND privilege_type IN ('INSERT', 'UPDATE')
ORDER BY column_name;
