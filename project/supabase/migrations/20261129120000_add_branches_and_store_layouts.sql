/*
# Dashboard-managed branches and store layouts

1. New Tables
- `branches`: branches added from the manager dashboard (full metadata, same shape as lib/branches.ts).
- `store_layouts`: per-branch aisle layout (label, color, vertical position on the map) as jsonb.
- `recipes`: recipes accepted from the AI assistant (optional history).

2. Modified Tables
- Drops the FK shopping_products.branch_id -> store_branches(id), because branch ids
  now come from lib/branches.ts and the new `branches` table, not only from `store_branches`.

3. Security
- RLS enabled. The app has no sign-in, so (like the existing tables) policies are open to anon.
  IMPORTANT: this means anyone with the anon key can edit branches/layouts. Before a public
  launch, add Supabase Auth for managers and restrict INSERT/UPDATE/DELETE to them.
*/

ALTER TABLE public.shopping_products DROP CONSTRAINT IF EXISTS shopping_products_branch_id_fkey;

CREATE TABLE IF NOT EXISTS public.branches (
  id text PRIMARY KEY,
  chain_id text NOT NULL DEFAULT 'osher-ad',
  chain_name text NOT NULL DEFAULT 'אושר עד',
  name text NOT NULL,
  city text NOT NULL,
  address text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  map_image text NOT NULL DEFAULT '/image copy.png',
  lat double precision NOT NULL DEFAULT 32.0853,
  lng double precision NOT NULL DEFAULT 34.8338,
  open_hour integer NOT NULL DEFAULT 7 CHECK (open_hour BETWEEN 0 AND 23),
  close_hour integer NOT NULL DEFAULT 22 CHECK (close_hour BETWEEN 0 AND 24),
  price_level integer NOT NULL DEFAULT 2 CHECK (price_level BETWEEN 1 AND 3),
  price_multiplier numeric NOT NULL DEFAULT 1.0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.store_layouts (
  branch_id text PRIMARY KEY,
  aisles jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id text NOT NULL,
  title text NOT NULL,
  servings integer NOT NULL,
  source_query text NOT NULL DEFAULT '',
  ingredients jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_layouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.branches TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_layouts TO anon, authenticated;
GRANT SELECT, INSERT ON public.recipes TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_branches" ON public.branches;
CREATE POLICY "anon_select_branches" ON public.branches FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_branches" ON public.branches;
CREATE POLICY "anon_insert_branches" ON public.branches FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_branches" ON public.branches;
CREATE POLICY "anon_update_branches" ON public.branches FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_branches" ON public.branches;
CREATE POLICY "anon_delete_branches" ON public.branches FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_store_layouts" ON public.store_layouts;
CREATE POLICY "anon_select_store_layouts" ON public.store_layouts FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_store_layouts" ON public.store_layouts;
CREATE POLICY "anon_insert_store_layouts" ON public.store_layouts FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_store_layouts" ON public.store_layouts;
CREATE POLICY "anon_update_store_layouts" ON public.store_layouts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_store_layouts" ON public.store_layouts;
CREATE POLICY "anon_delete_store_layouts" ON public.store_layouts FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_recipes" ON public.recipes;
CREATE POLICY "anon_select_recipes" ON public.recipes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_recipes" ON public.recipes;
CREATE POLICY "anon_insert_recipes" ON public.recipes FOR INSERT TO anon, authenticated WITH CHECK (true);
