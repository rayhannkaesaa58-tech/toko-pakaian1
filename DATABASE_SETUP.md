# ⚠️ SETUP DATABASE - PENTING!

## 🚨 MASALAH DITEMUKAN
Register gagal karena **table `users` belum dibuat** dengan kolom `password`.

Error message: `Could not find the 'password' column of 'users'`

---

## ✅ SOLUSI: Buat Tables di Supabase

### Langkah 1: Buka Supabase Dashboard
1. Go to: https://supabase.com/dashboard
2. Login dengan akun Anda
3. Pilih project: **strzymbfstqdvitifoep**

### Langkah 2: Buka SQL Editor
1. Di sidebar kiri, cari "SQL Editor"
2. Klik "New Query"
3. Atau klik menu dropdown dan pilih "Create a new query"

### Langkah 3: Copy-Paste SQL INI

⚠️ **COPY SEMUA SQL DIBAWAH INI:**

```sql
-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  full_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index untuk email lookup
CREATE INDEX IF NOT EXISTS users_email_idx ON users(email);

-- Create products table  
CREATE TABLE IF NOT EXISTS products (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price BIGINT NOT NULL,
  stock BIGINT NOT NULL,
  image_url TEXT,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index untuk product user_id lookup
CREATE INDEX IF NOT EXISTS products_user_id_idx ON products(user_id);
```

### Langkah 4: Jalankan SQL
1. Paste SQL di atas ke SQL Editor
2. Klik tombol "Run" (hijau, di top-right)
3. Tunggu sampai selesai (tidak ada error)

### Langkah 5: Verifikasi Tables di Supabase
1. Buka "Table Editor" di sidebar kiri
2. Pastikan ada 2 table:
   - ✅ `users` - dengan columns: id, email, **password**, full_name, created_at, updated_at
   - ✅ `products` - dengan columns: id, user_id, name, description, price, stock, image_url, category, created_at, updated_at

---

## 🧪 Test Register Setelah Database Setup

Setelah table terbuat, test di terminal:

```bash
cd c:\toko-pakaian\backend
node test-register.js
```

**Expected output:**
```
✅ User created successfully
✅ User found
✅ Password valid
```

Jika berhasil, register siap digunakan!

---

## 🔧 Environment Variables

Backend `.env` sudah dikonfigurasi:
```env
SUPABASE_URL=https://strzymbfstqdvitifoep.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Jangan diubah!** ✅

---

## 🆘 Troubleshooting

### ❌ Masih Error "Could not find 'password' column"
- Table belum terbuat/update
- Ulang Langkah 3-4 di atas

### ❌ Error "duplicate key value violates unique constraint"
- Email sudah terdaftar di database
- Gunakan email BARU untuk test

### ❌ "Connection refused"
- Backend tidak running
- Terminal baru, jalankan: `cd c:\toko-pakaian\backend && npm run dev`

---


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
