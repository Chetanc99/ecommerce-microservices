-- Add an optional brand field used by the ShopNexa admin catalog filters.
-- Existing products keep their data; known seeded products get a brand for filtering.

ALTER TABLE products ADD COLUMN brand VARCHAR(120) NULL AFTER category;

UPDATE products SET brand = 'Apple' WHERE name LIKE 'Apple %';
UPDATE products SET brand = 'Dell' WHERE name LIKE 'Dell %';
UPDATE products SET brand = 'HP' WHERE name LIKE 'HP %';
UPDATE products SET brand = 'Lenovo' WHERE name LIKE 'Lenovo %';
UPDATE products SET brand = 'Samsung' WHERE name LIKE 'Samsung %';
UPDATE products SET brand = 'OnePlus' WHERE name LIKE 'OnePlus %';
UPDATE products SET brand = 'Google' WHERE name LIKE 'Google %';
UPDATE products SET brand = 'Sony' WHERE name LIKE 'Sony %';
UPDATE products SET brand = 'boAt' WHERE name LIKE 'boAt %';
UPDATE products SET brand = 'Jabra' WHERE name LIKE 'Jabra %';
UPDATE products SET brand = 'Noise' WHERE name LIKE 'Noise %';
UPDATE products SET brand = 'LG' WHERE name LIKE 'LG %';
UPDATE products SET brand = 'Logitech' WHERE name LIKE 'Logitech %';
UPDATE products SET brand = 'Keychron' WHERE name LIKE 'Keychron %';
UPDATE products SET brand = 'JBL' WHERE name LIKE 'JBL %';
UPDATE products SET brand = 'SanDisk' WHERE name LIKE 'SanDisk %';

CREATE INDEX idx_products_brand ON products (brand);
