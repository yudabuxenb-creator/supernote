/*
# Create shared shopping products table

1. New Tables
- `shopping_products` stores the persistent supermarket shopping list used by the app.
- `id` is the stable product identifier.
- `name`, `barcode`, `location`, `instruction`, and `image` describe the product shown in the UI.
- `price` stores the display price.
- `aisle_number` stores the navigation aisle.
- `is_permanent` distinguishes the fixed shopping list from one-time additions.
- `created_at` and `updated_at` record persistence timestamps.

2. Modified Tables
- None.

3. Security
- Row-level security is enabled.
- This app has no sign-in screen and intentionally uses one shared shopping list, so anon and authenticated roles receive separate CRUD policies.

4. Important Notes
- The table is additive and keeps product data durable across reloads and devices using the same app.
- Policies are split by CRUD action to keep access explicit.
*/

CREATE TABLE IF NOT EXISTS public.shopping_products (
  id text PRIMARY KEY,
  name text NOT NULL,
  barcode text NOT NULL,
  location text NOT NULL DEFAULT '',
  instruction text NOT NULL DEFAULT '',
  image text NOT NULL DEFAULT '',
  price numeric(10, 2) NOT NULL DEFAULT 0,
  aisle_number integer NOT NULL DEFAULT 1,
  is_permanent boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shopping_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_shopping_products" ON public.shopping_products;
CREATE POLICY "anon_select_shopping_products" ON public.shopping_products FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_shopping_products" ON public.shopping_products;
CREATE POLICY "anon_insert_shopping_products" ON public.shopping_products FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_shopping_products" ON public.shopping_products;
CREATE POLICY "anon_update_shopping_products" ON public.shopping_products FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_shopping_products" ON public.shopping_products;
CREATE POLICY "anon_delete_shopping_products" ON public.shopping_products FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS shopping_products_barcode_idx ON public.shopping_products (barcode);
CREATE INDEX IF NOT EXISTS shopping_products_aisle_idx ON public.shopping_products (aisle_number);
