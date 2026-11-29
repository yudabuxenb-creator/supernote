/*
# Manager authentication

1. New Tables
- `managers`: user ids (from auth.users) allowed to use the manager dashboard.
  Rows are added only by an admin via SQL (see README), never from the client.

2. Functions
- `is_manager()`: true when the signed-in user is listed in `managers`.

3. Security changes
- `branches` and `store_layouts`: SELECT stays public (shoppers need to read them);
  INSERT/UPDATE/DELETE now require is_manager().
- NOT changed: `shopping_products`, `product_reports`, analytics tables. Shoppers write to
  them without signing in (cart sync, community reports), so locking them needs a separate redesign.
*/

CREATE TABLE IF NOT EXISTS public.managers (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.managers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.managers FROM anon, authenticated;
GRANT SELECT ON public.managers TO authenticated;
DROP POLICY IF EXISTS "managers_select_self" ON public.managers;
CREATE POLICY "managers_select_self" ON public.managers FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.is_manager()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.managers WHERE user_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.is_manager() FROM public;
GRANT EXECUTE ON FUNCTION public.is_manager() TO anon, authenticated;

-- branches
REVOKE INSERT, UPDATE, DELETE ON public.branches FROM anon;
DROP POLICY IF EXISTS "anon_insert_branches" ON public.branches;
DROP POLICY IF EXISTS "anon_update_branches" ON public.branches;
DROP POLICY IF EXISTS "anon_delete_branches" ON public.branches;
DROP POLICY IF EXISTS "manager_insert_branches" ON public.branches;
CREATE POLICY "manager_insert_branches" ON public.branches FOR INSERT TO authenticated WITH CHECK (public.is_manager());
DROP POLICY IF EXISTS "manager_update_branches" ON public.branches;
CREATE POLICY "manager_update_branches" ON public.branches FOR UPDATE TO authenticated USING (public.is_manager()) WITH CHECK (public.is_manager());
DROP POLICY IF EXISTS "manager_delete_branches" ON public.branches;
CREATE POLICY "manager_delete_branches" ON public.branches FOR DELETE TO authenticated USING (public.is_manager());

-- store_layouts
REVOKE INSERT, UPDATE, DELETE ON public.store_layouts FROM anon;
DROP POLICY IF EXISTS "anon_insert_store_layouts" ON public.store_layouts;
DROP POLICY IF EXISTS "anon_update_store_layouts" ON public.store_layouts;
DROP POLICY IF EXISTS "anon_delete_store_layouts" ON public.store_layouts;
DROP POLICY IF EXISTS "manager_insert_store_layouts" ON public.store_layouts;
CREATE POLICY "manager_insert_store_layouts" ON public.store_layouts FOR INSERT TO authenticated WITH CHECK (public.is_manager());
DROP POLICY IF EXISTS "manager_update_store_layouts" ON public.store_layouts;
CREATE POLICY "manager_update_store_layouts" ON public.store_layouts FOR UPDATE TO authenticated USING (public.is_manager()) WITH CHECK (public.is_manager());
DROP POLICY IF EXISTS "manager_delete_store_layouts" ON public.store_layouts;
CREATE POLICY "manager_delete_store_layouts" ON public.store_layouts FOR DELETE TO authenticated USING (public.is_manager());
