-- ============================================
-- FIX DATABASE - TAMBAH KOLOM PASSWORD
-- ============================================
-- Jalankan SQL INI di Supabase SQL Editor
-- (Copy-paste semuanya, lalu Run)
-- ============================================

-- OPSI 1: Tambah kolom password ke users table yang sudah ada
-- (Jika table users sudah punya data lain, gunakan ini)

ALTER TABLE users ADD COLUMN password TEXT NOT NULL DEFAULT 'temporary';
ALTER TABLE users ALTER COLUMN password DROP DEFAULT;

-- ============================================
-- ATAU
-- ============================================

-- OPSI 2: Hapus dan recreate (RECOMMENDED - lebih bersih)
-- (Jika table kosong atau ingin fresh start, gunakan ini)

-- Drop existing tables
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create users table dengan schema yang lebih lengkap
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  profile_picture_url TEXT,
  role VARCHAR(50) DEFAULT 'customer',
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);

-- Create products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price BIGINT NOT NULL,
  stock BIGINT NOT NULL,
  image_url TEXT,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_user_id ON products(user_id);

-- DISABLE RLS for Development (simpel, tanpa auth issue)
-- Nanti bisa enable RLS setelah Supabase Auth setup
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
