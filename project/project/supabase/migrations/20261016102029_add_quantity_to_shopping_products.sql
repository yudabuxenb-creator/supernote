/*
# Add product quantities

1. Modified Tables
- `shopping_products.quantity` stores the desired quantity for each product and defaults to 1.

2. Security
- Existing row-level security and CRUD policies remain unchanged.

3. Important Notes
- This is an additive column change and preserves all existing products.
- Existing rows receive quantity 1 so current shopping lists remain valid.
*/

ALTER TABLE public.shopping_products
  ADD COLUMN IF NOT EXISTS quantity integer NOT NULL DEFAULT 1;
