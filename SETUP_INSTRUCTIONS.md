# Setup dan Testing Toko Pakaian

## 1. Setup Database Supabase

### Langkah 1: Buat Project Supabase
- Buka https://supabase.com
- Buatkan project baru
- Catat URL dan API Key

### Langkah 2: Buat Tables
Jalankan SQL queries berikut di Supabase SQL Editor:

```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  full_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE products (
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

CREATE INDEX users_email_idx ON users(email);
CREATE INDEX products_user_id_idx ON products(user_id);
```

## 2. Setup Backend

### Install Dependencies
```bash
cd c:\toko-pakaian\backend
npm install
```

### Konfigurasi .env
Buat file `c:\toko-pakaian\backend\.env`:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### Jalankan Backend
```bash
npm run dev
# atau
npm start
```

Server akan running di http://localhost:5000

## 3. Setup Frontend

### Install Dependencies
```bash
cd c:\toko-pakaian\frontend
npm install
```

### Konfigurasi .env
File `c:\toko-pakaian\frontend\.env` sudah ada dengan:

```env
VITE_API_URL=http://localhost:5000
```

Jangan diubah!

### Jalankan Frontend
```bash
npm run dev
```

Frontend akan running di http://localhost:5173

## 4. Testing Application

### Test API dengan cURL atau Postman

#### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "full_name": "John Doe"
  }'
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Catat token dari response.

#### Get All Products
```bash
curl http://localhost:5000/api/products
```

#### Create Product (Butuh Token)
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Kemeja Polo",
    "description": "Kemeja polo premium",
    "price": 150000,
    "stock": 10,
    "category": "Pria",
    "image_url": "https://example.com/image.jpg"
  }'
```

### Test UI di Browser

1. **Home Page** - http://localhost:5173
   - Harus menampilkan navbar
   - Belum ada produk, tampil pesan kosong

2. **Register** - http://localhost:5173/register
   - Isi form dengan data baru
   - Klik Submit
   - Seharusnya redirect ke login

3. **Login** - http://localhost:5173/login
   - Gunakan email dan password dari register
   - Klik Submit
   - Seharusnya redirect ke home

4. **Manage Products** - http://localhost:5173/manage
   - Hanya bisa diakses setelah login
   - Isi form untuk tambah produk
   - Tekan "Add Product"

5. **View Products** - http://localhost:5173
   - Reload halaman setelah logout/login
   - Lihat produk yang sudah dibuat

6. **Product Detail** - http://localhost:5173/product/[id]
   - Klik produk di home
   - Lihat detail produk

7. **Edit/Delete** - Di product detail atau manage
   - Test edit dan delete

## 5. Troubleshooting

### "Cannot find module"
```bash
# Reinstall dependencies
npm install
```

### CORS Error
- Pastikan backend running di port 5000
- Pastikan frontend .env punya VITE_API_URL=http://localhost:5000

### Database Connection Error
- Cek SUPABASE_URL dan SUPABASE_KEY di .env
- Pastikan internet connection aktif

### CSS Tidak Muncul
- Hardrefresh browser (Ctrl+Shift+Del)
- Clear cache

### Port 5000/3000 Sudah Terpakai
```bash
# Ubah PORT di backend .env
# atau kill process
netstat -ano | findstr :5000
taskkill /PID [PID] /F
```

## 6. API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Create new user |
| POST | /api/auth/login | No | Login user |
| POST | /api/auth/verify | Yes | Verify token |
| GET | /api/products | No | Get all products |
| GET | /api/products/:id | No | Get single product |
| POST | /api/products | Yes | Create product |
| PUT | /api/products/:id | Yes | Update product |
| DELETE | /api/products/:id | Yes | Delete product |

## 7. Struktur Project

```
c:\toko-pakaian\
├── backend/
│   ├── server.js          # Express server
│   ├── db.js              # Supabase config
│   ├── auth.js            # JWT utilities
│   ├── routes/
│   │   ├── authRoutes.js  # Auth endpoints
│   │   └── routes.js      # Product endpoints
│   ├── .env               # Environment variables
│   └── package.json       # Dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main router
│   │   ├── App.css
│   │   ├── index.css      # Global styles
│   │   ├── main.jsx       # React entry
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Navbar.css
│   │   │   ├── ProductGrid.jsx
│   │   │   ├── ProductGrid.css
│   │   │   ├── ProductCard.jsx
│   │   │   └── ProductCard.css
│   │   └── pages/
│   │       ├── Home.jsx & Home.css
│   │       ├── Login.jsx
│   │       ├── Register.jsx
│   │       ├── Auth.css
│   │       ├── ProductDetail.jsx & ProductDetail.css
│   │       └── ManageProducts.jsx & ManageProducts.css
│   ├── .env               # Frontend env vars
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── SETUP_INSTRUCTIONS.md  # File ini

```

---

Generated: Setup framework untuk toko pakaian dengan struktur gerabah-ukt
