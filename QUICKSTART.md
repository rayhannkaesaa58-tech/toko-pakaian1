# Quick Start Guide - Toko Pakaian

Setup project dalam 5 menit!

## Prerequisites

- Node.js 16+ installed
- npm atau yarn
- Supabase account
- Git

## Step 1: Clone Repository

```bash
cd c:\toko-pakaian
```

## Step 2: Setup Supabase

1. Buat akun di [supabase.com](https://supabase.com/)
2. Buat project baru
3. Jalankan SQL queries dari [DATABASE_SETUP.md](./DATABASE_SETUP.md)
4. Copy Project URL dan API Key

## Step 3: Setup Backend

```bash
cd backend

npm install

# Create .env file
copy .env.example .env
```

Edit `.env`:
```
SUPABASE_URL=paste_your_supabase_url
SUPABASE_KEY=paste_your_supabase_key
JWT_SECRET=your_random_secret_key_12345
JWT_EXPIRE=86400
PORT=5000
NODE_ENV=development
```

```bash
npm run dev
```

✅ Backend running di `http://localhost:5000`

## Step 4: Setup Frontend

Buka terminal baru:

```bash
cd frontend

npm install

# Create .env file
copy .env.example .env
```

Edit `.env`:
```
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

✅ Frontend running di `http://localhost:3000`

## Step 5: Test Aplikasi

1. Buka browser: `http://localhost:3000`
2. Klik **Daftar** untuk membuat akun
3. Masukkan data:
   - Nama: Test User
   - Email: test@example.com
   - Password: password123
4. Klik **Daftar**
5. Setelah login, klik **Kelola Produk**
6. Tambahkan produk pakaian baru

## Kategori Produk Default

- T-shirt - Kaos
- Pants - Celana
- Dress - Gaun
- Jackets - Jaket
- Accessories - Aksesoris

## API Testing dengan curl

```bash
# Get all products
curl http://localhost:5000/api/products

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Common Issues

**Backend won't start**
```
- Check if port 5000 is in use
- Make sure .env file exists with correct credentials
- Run: npm install again
```

**Frontend won't connect to backend**
```
- Check VITE_API_URL in .env
- Make sure backend is running (localhost:5000)
- Check browser console for errors (F12)
```

**Supabase connection error**
```
- Verify SUPABASE_URL dan KEY di .env
- Test credentials di Supabase dashboard
- Make sure tables exist (check DATABASE_SETUP.md)
```

## Dokumentasi Lengkap

- 📖 [README.md](./README.md) - Overview lengkap
- 🗄️ [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Database schema
- 🔐 [AUTH_SETUP.md](./AUTH_SETUP.md) - Authentication setup
- 📡 [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - API reference

## Next Steps

1. Customize warna tema di `frontend/src/index.css`
2. Tambahkan lebih banyak kategori produk
3. Implementasi fitur search & filter
4. Deploy ke Vercel/Netlify
5. Setup payment gateway untuk checkout

Selamat! Aplikasi Toko Pakaian siap digunakan! 🎉
