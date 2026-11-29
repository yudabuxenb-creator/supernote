/*
# Community reports and branch analytics

1. New Tables
- `product_reports`: shopper reports per branch and product barcode.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `branch_id` (text, not null) — the store branch the report refers to.
  - `product_barcode` (text, not null) — reported product barcode.
  - `product_name` (text, not null) — display name at report time.
  - `report_type` (text, not null) — 'missing' (out of stock) or 'moved' (relocated).
  - `new_aisle_number` (integer, nullable) — new aisle when type is 'moved'.
  - `note` (text, default '') — optional short shopper note.
  - `status` (text, default 'open') — 'open', 'resolved' (restocked/handled) or 'ignored'.
  - `confirmations` (integer, default 0) — shoppers confirming the report is still accurate.
  - `created_at`, `updated_at` (timestamptz).
- `search_events`: search/demand analytics per branch.
  - `id`, `branch_id`, `term` (searched text), `found` (boolean whether the product was found), `created_at`.
- `aisle_visits`: traffic insights per branch aisle.
  - `id`, `branch_id`, `aisle_number`, `dwell_seconds`, `created_at`.

2. Security
- Row-level security enabled on all three tables.
- The app has no sign-in, so data is intentionally shared: CRUD granted to anon + authenticated
  with permissive policies for each verb (SELECT/INSERT/UPDATE/DELETE as separate policies).

3. Important Notes
- No existing tables are modified; no data is deleted.
- Indexes added for the frequent lookups: reports by branch+barcode and branch+status,
  search events by branch, aisle visits by branch.
*/

CREATE TABLE IF NOT EXISTS public.product_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id text NOT NULL,
  product_barcode text NOT NULL,
  product_name text NOT NULL,
  report_type text NOT NULL CHECK (report_type IN ('missing', 'moved')),
  new_aisle_number integer,
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'ignored')),
  confirmations integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS product_reports_branch_barcode_idx ON public.product_reports (branch_id, product_barcode);
CREATE INDEX IF NOT EXISTS product_reports_branch_status_idx ON public.product_reports (branch_id, status);

CREATE TABLE IF NOT EXISTS public.search_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id text NOT NULL,
  term text NOT NULL,
  found boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS search_events_branch_idx ON public.search_events (branch_id);

CREATE TABLE IF NOT EXISTS public.aisle_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id text NOT NULL,
  aisle_number integer NOT NULL,
  dwell_seconds integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS aisle_visits_branch_idx ON public.aisle_visits (branch_id);

ALTER TABLE public.product_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aisle_visits ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_reports TO anon, authenticated;
GRANT SELECT, INSERT ON public.search_events TO anon, authenticated;
GRANT SELECT, INSERT ON public.aisle_visits TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_product_reports" ON public.product_reports;
CREATE POLICY "anon_select_product_reports" ON public.product_reports FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_product_reports" ON public.product_reports;
CREATE POLICY "anon_insert_product_reports" ON public.product_reports FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_product_reports" ON public.product_reports;
CREATE POLICY "anon_update_product_reports" ON public.product_reports FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_product_reports" ON public.product_reports;
CREATE POLICY "anon_delete_product_reports" ON public.product_reports FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_search_events" ON public.search_events;
CREATE POLICY "anon_select_search_events" ON public.search_events FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_search_events" ON public.search_events;
CREATE POLICY "anon_insert_search_events" ON public.search_events FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_select_aisle_visits" ON public.aisle_visits;
CREATE POLICY "anon_select_aisle_visits" ON public.aisle_visits FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_aisle_visits" ON public.aisle_visits;
CREATE POLICY "anon_insert_aisle_visits" ON public.aisle_visits FOR INSERT TO anon, authenticated WITH CHECK (true);
