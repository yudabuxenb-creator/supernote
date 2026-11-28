/*
# Update the default multi-aisle route

1. Modified Data
- The ketchup product now belongs to aisle 2.
- The mango-pineapple-strawberry drink now belongs to aisle 4.
- Locations and walking instructions are updated to match the multi-aisle route.

2. Security
- No access policies are changed.

3. Important Notes
- Only product metadata is updated; no rows are deleted.
- The change applies to the shared Bnei Brak default list.
*/

UPDATE public.shopping_products
SET location = 'מדף רטבים, מעבר 2', instruction = 'צעד 20 מטרים לאורך מעבר 1 ואז פנה שמאלה למעבר 2', aisle_number = 2, updated_at = now()
WHERE id = '2' AND branch_id = 'bnei-brak';

UPDATE public.shopping_products
SET location = 'מקררי שתייה, מעבר 4', instruction = 'המשך דרך קצה מעבר 3 ופנה למעבר 4', aisle_number = 4, updated_at = now()
WHERE id = '3' AND branch_id = 'bnei-brak';
