-- ChiLaChiLo T5 QA seed data
-- Jalankan setelah server/database/schema.sql pada DATABASE QA/STAGING.
-- Aman dijalankan berulang: hanya menambah record QA yang belum ada.
-- Tidak menghapus atau mengubah record bisnis yang sudah ada.
-- Jangan jalankan pada production tanpa persetujuan pemilik data.

BEGIN;

-- Dedicated QA branch, separate from operational branches.
INSERT INTO branches (name, manager_name, status)
VALUES ('Cabang QA T5', 'Tim QA ChiLaChiLo', 'active')
ON CONFLICT (name) DO NOTHING;

-- Deterministic test products for positive and negative stock scenarios.
INSERT INTO products (branch_id, name, price, stock, unit, is_active)
SELECT b.id, v.name, v.price, v.stock, 'Porsi', TRUE
FROM branches b
CROSS JOIN (VALUES
  ('QA T5 - Produk Stok Cukup', 12000::numeric, 20),
  ('QA T5 - Produk Stok Rendah', 8000::numeric, 2),
  ('QA T5 - Produk Stok Nol', 5000::numeric, 0)
) AS v(name, price, stock)
WHERE b.name = 'Cabang QA T5'
ON CONFLICT (branch_id, name) DO NOTHING;

-- Ingredients cover normal and below-minimum inventory states.
INSERT INTO ingredients (branch_id, name, stock, minimum_stock, unit)
SELECT b.id, v.name, v.stock, v.minimum_stock, v.unit
FROM branches b
CROSS JOIN (VALUES
  ('QA T5 - Tepung Normal', 25::numeric, 5::numeric, 'kg'),
  ('QA T5 - Bumbu Menipis', 1::numeric, 3::numeric, 'kg'),
  ('QA T5 - Saus Habis', 0::numeric, 2::numeric, 'liter')
) AS v(name, stock, minimum_stock, unit)
WHERE b.name = 'Cabang QA T5'
ON CONFLICT (branch_id, name) DO NOTHING;

-- Create a dedicated active QA shift only when none exists.
INSERT INTO shifts (branch_id, name, status)
SELECT b.id, 'QA T5 - Shift Pengujian', 'active'
FROM branches b
WHERE b.name = 'Cabang QA T5'
  AND NOT EXISTS (
    SELECT 1 FROM shifts s
    WHERE s.branch_id = b.id AND s.status = 'active'
  );

COMMIT;

-- Verification queries: expected 3 products, 3 ingredients and 1 active shift.
SELECT b.id AS branch_id, b.name AS branch_name,
       (SELECT COUNT(*) FROM products p WHERE p.branch_id = b.id AND p.name LIKE 'QA T5 - %') AS qa_products,
       (SELECT COUNT(*) FROM ingredients i WHERE i.branch_id = b.id AND i.name LIKE 'QA T5 - %') AS qa_ingredients,
       (SELECT COUNT(*) FROM shifts s WHERE s.branch_id = b.id AND s.status = 'active') AS active_shifts
FROM branches b
WHERE b.name = 'Cabang QA T5';

SELECT p.id, p.name, p.price, p.stock, p.unit
FROM products p
JOIN branches b ON b.id = p.branch_id
WHERE b.name = 'Cabang QA T5' AND p.name LIKE 'QA T5 - %'
ORDER BY p.id;

SELECT i.id, i.name, i.stock, i.minimum_stock, i.unit,
       (i.stock <= i.minimum_stock) AS needs_restock
FROM ingredients i
JOIN branches b ON b.id = i.branch_id
WHERE b.name = 'Cabang QA T5' AND i.name LIKE 'QA T5 - %'
ORDER BY i.id;
