# Database Setup - Toko Pakaian

Panduan complete setup untuk database Supabase.

## Prerequisites

- Akun Supabase aktif
- Akses ke Supabase dashboard
- Credentials Supabase disiapkan

## Database Schema

### 1. Users Table

Table untuk menyimpan data user.

```sql
CREATE TABLE users (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  full_name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create index untuk email
CREATE INDEX users_email_idx ON users(email);
```

### 2. Products Table

Table untuk menyimpan data produk pakaian.

```sql
CREATE TABLE products (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  price bigint NOT NULL,
  stock bigint NOT NULL,
  category text,
  size text,
  color text,
  image_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create index untuk user_id dan category
CREATE INDEX products_user_id_idx ON products(user_id);
CREATE INDEX products_category_idx ON products(category);
```

## Setup Steps di Supabase Dashboard

### Step 1: Buka SQL Editor

1. Login ke [app.supabase.com](https://app.supabase.com)
2. Pilih project Anda
3. Buka **SQL Editor** dari sidebar
4. Klik **New Query**

### Step 2: Buat Users Table

Copy dan jalankan query users table di atas.

### Step 3: Buat Products Table

Copy dan jalankan query products table di atas.

### Step 4: Enable Row Level Security (RLS)

```sql
-- Enable RLS untuk users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users hanya bisa baca profil mereka sendiri
CREATE POLICY "Users can read their own profile" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Enable RLS untuk products table
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone dapat membaca semua products
CREATE POLICY "Products are publicly readable" ON products
  FOR SELECT USING (true);

-- Policy: Users hanya bisa edit/delete products mereka
CREATE POLICY "Users can edit their own products" ON products
  FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete their own products" ON products
  FOR DELETE USING (auth.uid()::text = user_id::text);

-- Policy: Users yang login bisa insert products
CREATE POLICY "Authenticated users can insert products" ON products
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);
```

## Verifikasi Setup

### Check Tables

```sql
-- Lihat structure users table
SELECT * FROM information_schema.columns WHERE table_name='users';

-- Lihat structure products table
SELECT * FROM information_schema.columns WHERE table_name='products';
```

### Test Insert Data (Optional)

```sql
-- Insert test user
INSERT INTO users (email, password, full_name) 
VALUES ('test@example.com', 'hashed_password', 'Test User');

-- Insert test product
INSERT INTO products (user_id, name, description, price, stock, category, size, color)
VALUES (1, 'Kaos Premium', 'Kaos 100% cotton', 89000, 50, 'T-shirt', 'M', 'Hitam');
```

## Get Connection Details

1. Pergi ke **Settings → API** di Supabase dashboard
2. Copy:
   - **Service Role** key (untuk backend)
   - **Project URL**

Gunakan credentials ini untuk `SUPABASE_URL` dan `SUPABASE_KEY` di file `.env`.

## Troubleshooting

### Tabel tidak muncul

- Refresh page Supabase
- Pastikan SQL query executed tanpa error
- Check di **Table Editor** untuk verify

### RLS error saat insert

- Pastikan sudah buat policies yang benar
- Check RLS enabled di table settings
- Verify user_id yang dikirim sesuai dengan auth user

### Connection failed

- Pastikan URL dan KEY benar di .env
- Pastikan Network/Firewall memperbolehkan koneksi
- Test via Supabase SQL editor untuk verify credentials

## Backup & Migration

### Export Data

Di Supabase dashboard:
1. Pergi ke **Backups** section
2. Klik **Download** untuk backup terbaru
3. Data akan didownload sebagai file SQL

### Import Data

```bash
# Via CLI
supabase db push
```

## Production Checklist

- [ ] RLS diaktifkan untuk semua table
- [ ] Indexes dibuat untuk foreign keys
- [ ] Backup policy dikonfigurasi
- [ ] Connection limit sesuai plan
- [ ] Monitoring aktif untuk query performance
