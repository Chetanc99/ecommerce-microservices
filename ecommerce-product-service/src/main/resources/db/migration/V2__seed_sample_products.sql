-- Seed the ShopNexa sample catalog once.
-- The WHERE NOT EXISTS guards keep the migration safe if a product was already
-- created manually with the same name.
INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Apple MacBook Air M3', '13.6-inch Liquid Retina display, Apple M3 chip, 8GB unified memory, 256GB SSD, macOS.', 114900.00, 14, 'Laptops', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Apple MacBook Air M3');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Dell Inspiron 15 3530', '15.6-inch FHD laptop with Intel Core i5-1334U, 16GB RAM, 512GB SSD, and Windows 11.', 58990.00, 20, 'Laptops', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Dell Inspiron 15 3530');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'HP Pavilion 14 x360', 'Convertible 14-inch FHD touch laptop with Intel Core i5, 16GB RAM, 512GB SSD, and Windows 11.', 66990.00, 16, 'Laptops', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'HP Pavilion 14 x360');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Lenovo IdeaPad Slim 3', '15.6-inch FHD laptop with AMD Ryzen 5 7520U, 8GB RAM, 512GB SSD, and Windows 11.', 48990.00, 18, 'Laptops', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Lenovo IdeaPad Slim 3');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Apple iPhone 16', '6.1-inch Super Retina XDR display, A18 chip, 48MP Fusion camera, and 128GB storage.', 79900.00, 25, 'Smartphones', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Apple iPhone 16');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Samsung Galaxy S25', '6.2-inch Dynamic AMOLED 2X display, Snapdragon 8 Elite, 12GB RAM, 256GB storage, and Galaxy AI.', 74999.00, 22, 'Smartphones', 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Samsung Galaxy S25');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'OnePlus 13', '6.82-inch 2K AMOLED display, Snapdragon 8 Elite, 12GB RAM, 256GB storage, and a 6000mAh battery.', 69999.00, 16, 'Smartphones', 'https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'OnePlus 13');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Google Pixel 9', '6.3-inch Actua OLED display, Google Tensor G4, 12GB RAM, 128GB storage, and an advanced AI camera.', 65999.00, 14, 'Smartphones', 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Google Pixel 9');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Samsung Galaxy Tab S9', '11-inch Dynamic AMOLED 2X tablet with Snapdragon 8 Gen 2, 8GB RAM, 128GB storage, and S Pen support.', 67999.00, 12, 'Tablets', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Samsung Galaxy Tab S9');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Apple iPad Air (M2)', '11-inch Liquid Retina display, Apple M2 chip, 128GB storage, Wi-Fi 6E, and all-day battery life.', 59900.00, 15, 'Tablets', 'https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Apple iPad Air (M2)');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Lenovo Tab P11 (2nd Gen)', '11.5-inch 2K display, Snapdragon 7c Gen 2, 6GB RAM, 128GB storage, and optional keyboard support.', 24999.00, 20, 'Tablets', 'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Lenovo Tab P11 (2nd Gen)');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Sony WH-1000XM5', 'Wireless noise-cancelling over-ear headphones with 30-hour battery life and multipoint connection.', 34990.00, 18, 'Headphones and Earbuds', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Sony WH-1000XM5');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Apple AirPods Pro (2nd Gen)', 'Active noise cancellation, Adaptive Transparency, USB-C charging case, and up to 6 hours of listening.', 23900.00, 30, 'Headphones and Earbuds', 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Apple AirPods Pro (2nd Gen)');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'boAt Airdopes 141', 'TWS earbuds with ENx noise cancellation, 42-hour playback, and a low-latency gaming mode.', 1499.00, 60, 'Headphones and Earbuds', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'boAt Airdopes 141');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Jabra Elite 8 Active', 'Rugged true wireless earbuds with adaptive ANC, Dolby Audio, and up to 32 hours of battery life.', 18999.00, 16, 'Headphones and Earbuds', 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Jabra Elite 8 Active');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Samsung Galaxy Watch6', '40mm Bluetooth smartwatch with AMOLED display, sleep coaching, and heart-rate tracking.', 26999.00, 18, 'Smart Watches', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Samsung Galaxy Watch6');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Apple Watch Series 9', '41mm GPS smartwatch with S9 chip, Always-On Retina display, ECG, and blood oxygen apps.', 41900.00, 12, 'Smart Watches', 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Apple Watch Series 9');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Noise ColorFit Pro 5', '1.85-inch AMOLED smartwatch with Bluetooth calling, SpO2 tracking, and 7-day battery life.', 3499.00, 45, 'Smart Watches', 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Noise ColorFit Pro 5');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'LG UltraWide 34WP65C', '34-inch QHD UltraWide curved monitor with a 160Hz refresh rate, HDR10, and AMD FreeSync.', 48990.00, 9, 'Monitors', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'LG UltraWide 34WP65C');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Dell UltraSharp U2723QE', '27-inch 4K IPS Black monitor with a USB-C hub, 90W power delivery, and 98% DCI-P3 coverage.', 56990.00, 8, 'Monitors', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Dell UltraSharp U2723QE');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Logitech MX Master 3S', 'Wireless performance mouse with an 8K DPI sensor, quiet clicks, and multi-device Flow control.', 8995.00, 26, 'Keyboards and Mouse', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Logitech MX Master 3S');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Keychron K8 Mechanical Keyboard', 'Hot-swappable tenkeyless mechanical keyboard with Bluetooth and wired connectivity plus RGB backlight.', 9499.00, 20, 'Keyboards and Mouse', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Keychron K8 Mechanical Keyboard');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'Sony DualSense Wireless Controller', 'Wireless controller for PS5 with haptic feedback, adaptive triggers, and a built-in microphone.', 6490.00, 30, 'Gaming Accessories', 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Sony DualSense Wireless Controller');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'JBL Flip 6', 'Portable Bluetooth speaker with 12-hour battery life, IP67 waterproof rating, and JBL Pro Sound.', 12999.00, 24, 'Speakers', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'JBL Flip 6');

INSERT INTO products (name, description, price, quantity, category, image_url, created_at, updated_at, version)
SELECT 'SanDisk Extreme Portable SSD 1TB', '1TB USB-C portable SSD with up to 1050MB/s read speeds and IP65 water resistance.', 8499.00, 35, 'Computer Accessories', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=800&q=80', NOW(6), NULL, 0 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'SanDisk Extreme Portable SSD 1TB');
