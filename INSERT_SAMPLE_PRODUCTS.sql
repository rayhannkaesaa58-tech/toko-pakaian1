-- ============================================
-- INSERT SAMPLE PRODUCTS - TOKO PAKAIAN
-- ============================================

-- NOTE: Pastikan USER sudah ada dulu!
-- Jika belum ada user, uncomment bagian INSERT USER dibawah ini

-- ============================================
-- OPSI 1: INSERT USER DULU (jika belum ada)
-- ============================================

-- INSERT INTO users (email, username, password, full_name) VALUES
-- ('admin@tokopkakaian.com', 'admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyu5EGJ.VzRpE92qWL4B8gYvA0sSl5JZs6', 'Admin Toko');

-- Get user ID dari query di atas, gunakan untuk INSERT PRODUCTS

-- ============================================
-- OPSI 2: INSERT PRODUCTS (nanti kamu ubah user_id sesuai user yang login)
-- ============================================

-- Cari user_id dulu:
SELECT id FROM users LIMIT 1;

-- Lalu copy ID tersebut dan ganti 'USER_ID_DISINI' di query dibawah

INSERT INTO products (user_id, name, description, price, stock, category, image_url) VALUES
('USER_ID_DISINI', 'Kaos Polos Premium', 'Kaos polos premium 100% katun, nyaman dan tahan lama', 89000, 50, 'Pria', 'https://via.placeholder.com/300x300?text=Kaos+Polos'),
('USER_ID_DISINI', 'Kemeja Casual', 'Kemeja casual untuk pria dengan desain modern', 199000, 30, 'Pria', 'https://via.placeholder.com/300x300?text=Kemeja+Casual'),
('USER_ID_DISINI', 'Celana Jeans', 'Celana jeans dark blue, slim fit', 249000, 25, 'Pria', 'https://via.placeholder.com/300x300?text=Celana+Jeans'),
('USER_ID_DISINI', 'Gaun Casual', 'Gaun casual untuk wanita, bahan nyaman', 279000, 20, 'Wanita', 'https://via.placeholder.com/300x300?text=Gaun+Casual'),
('USER_ID_DISINI', 'Dress Pesta', 'Dress pesta elegan untuk wanita', 449000, 15, 'Wanita', 'https://via.placeholder.com/300x300?text=Dress+Pesta'),
('USER_ID_DISINI', 'Jaket Bomber', 'Jaket bomber fashion, cocok untuk casual outfit', 299000, 18, 'Unisex', 'https://via.placeholder.com/300x300?text=Jaket+Bomber'),
('USER_ID_DISINI', 'Hoodie Premium', 'Hoodie premium dengan material tebal dan nyaman', 249000, 22, 'Unisex', 'https://via.placeholder.com/300x300?text=Hoodie+Premium'),
('USER_ID_DISINI', 'Shirt Formal', 'Shirt formal untuk acara formal atau kantor', 349000, 16, 'Pria', 'https://via.placeholder.com/300x300?text=Shirt+Formal');

-- Verifikasi
SELECT * FROM products;
