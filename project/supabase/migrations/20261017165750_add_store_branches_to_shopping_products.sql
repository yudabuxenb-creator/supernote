/*
# Add store branches

1. New Tables
- `store_branches` stores the three selectable supermarket branches and their map metadata.
- `id` is the stable branch identifier.
- `name`, `city`, and `description` are shown in branch selection.

2. Modified Tables
- `shopping_products.branch_id` associates each product list with a branch.
- Existing products are assigned to the Bnei Brak branch so current data remains available.

3. Security
- Row-level security is enabled for the new branch table.
- Branches and branch product lists are intentionally shared for this no-sign-in app and expose separate CRUD policies to anon and authenticated roles.

4. Important Notes
- No existing product rows are deleted.
- The app can select a branch before loading its shopping list.
*/

CREATE TABLE IF NOT EXISTS public.store_branches (
  id text PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL,
  description text NOT NULL DEFAULT '',
  map_image text NOT NULL DEFAULT '/image copy.png',
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.store_branches (id, name, city, description, map_image)
VALUES
  ('bnei-brak', 'סניף בני ברק', 'בני ברק', 'הסניף המרכזי עם מחלקת החלב והמדפים הרחבה', '/image copy.png'),
  ('jerusalem', 'סניף ירושלים', 'ירושלים', 'סניף מרווח עם מסלול קניות נוח', '/image copy.png'),
  ('petah-tikva', 'סניף פתח תקווה', 'פתח תקווה', 'סניף משפחתי עם ניווט מהיר בין המעברים', '/image copy.png')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, city = EXCLUDED.city, description = EXCLUDED.description, map_image = EXCLUDED.map_image;

ALTER TABLE public.shopping_products
  ADD COLUMN IF NOT EXISTS branch_id text NOT NULL DEFAULT 'bnei-brak';

ALTER TABLE public.shopping_products
  DROP CONSTRAINT IF EXISTS shopping_products_branch_id_fkey;

ALTER TABLE public.shopping_products
  ADD CONSTRAINT shopping_products_branch_id_fkey
  FOREIGN KEY (branch_id) REFERENCES public.store_branches(id) ON UPDATE CASCADE;

ALTER TABLE public.store_branches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_store_branches" ON public.store_branches;
CREATE POLICY "anon_select_store_branches" ON public.store_branches FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_store_branches" ON public.store_branches;
CREATE POLICY "anon_insert_store_branches" ON public.store_branches FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_store_branches" ON public.store_branches;
CREATE POLICY "anon_update_store_branches" ON public.store_branches FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_store_branches" ON public.store_branches;
CREATE POLICY "anon_delete_store_branches" ON public.store_branches FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS shopping_products_branch_idx ON public.shopping_products (branch_id);
