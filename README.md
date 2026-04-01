# 🛍️ Toko Pakaian - Clothing Store

Complete clothing store application. Ready to use!

## 🚀 Quick Start

### 1. Setup Database
```bash
# Copy SQL dari SETUP_DATABASE.sql
# Jalankan di Supabase SQL Editor
```

### 2. Install & Run
```bash
# Backend
cd backend && npm install && npm run dev

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

### 3. Open Browser
http://localhost:3000 → Register → Login → Manage Products
✅ Responsive Design - Mobile-friendly interface
✅ Real-time Database - Integrasi Supabase
✅ Error Handling - Notifikasi error yang user-friendly
✅ Loading State - Indikator loading saat fetch data
✅ Kategori Produk - Filter berdasarkan jenis pakaian

## 🏗️ Struktur Project

```
toko-pakaian/
├── frontend/                 # React-Vite Frontend
│   ├── src/
│   │   ├── components/      # React Components
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductGrid.jsx
│   │   │   ├── ProductCard.jsx
│   │   ├── pages/          # Page Components
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── ProductDetailPage.jsx
│   │   │   └── ManageProductsPage.jsx
│   │   ├── App.jsx          # Main App Component
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Global Styles
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── index.html
│
└── backend/                  # Node.js/Express Backend
    ├── server.js            # Main server file
    ├── routes/
    │   ├── auth.js          # Authentication routes
    │   └── products.js      # Product CRUD routes
    ├── package.json
    ├── .env.example
    └── .gitignore
```

## 🎨 Warna Dominan

- **Primary Teal**: `#0D9488`
- **Secondary Teal**: `#14B8A6`
- **Light Teal**: `#CCFBF1`
- **White**: `#FFFFFF`
- **Dark Gray**: `#1F2937`
- **Light Gray**: `#F3F4F6`

## 🚀 Instalasi & Setup

### 1. Supabase Setup

1. Buat akun di [supabase.com](https://supabase.com/)
2. Buat project baru
3. Buat dua table:
   - `users` table: Untuk user authentication
   - `products` table: Untuk produk pakaian
4. Copy URL dan API Key dari Supabase (Settings → API)

Lihat `DATABASE_SETUP.md` untuk query SQL lengkap.

### 2. Backend Setup

```bash
cd backend
npm install

# Edit .env file dengan credentials Supabase & JWT
cp .env.example .env
```

File `.env`:
```
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=86400
PORT=5000
NODE_ENV=development
```

```bash
# Start development server
npm run dev
```

Backend akan berjalan di `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install

# Edit .env file
cp .env.example .env
npm run dev
```

File `.env`:
```
VITE_API_URL=http://localhost:5000/api
```

Frontend akan berjalan di `http://localhost:3000`

## 📡 API Endpoints

### Authentication

**POST** `/api/auth/register`
```json
{
  "full_name": "Nama Lengkap",
  "email": "user@example.com",
  "password": "password123"
}
```

**POST** `/api/auth/login`
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**POST** `/api/auth/verify`
- Headers: `Authorization: Bearer {token}`

### Products

**GET** `/api/products` - Ambil semua produk
**GET** `/api/products?category=T-shirt` - Filter berdasarkan kategori
**GET** `/api/products/:id` - Ambil produk berdasarkan ID

**POST** `/api/products` - Tambah produk baru (require auth)
```json
{
  "name": "Kaos Premium",
  "description": "Kaos 100% cotton berkualitas",
  "price": 89000,
  "stock": 50,
  "image_url": "https://...",
  "category": "T-shirt",
  "size": "M",
  "color": "Hitam"
}
```

**PUT** `/api/products/:id` - Update produk (require auth)
**DELETE** `/api/products/:id` - Hapus produk (require auth)

## 🌐 Deployment

### Deploy Backend ke Vercel

1. Push code ke GitHub
2. Buat akun di [vercel.com](https://vercel.com/)
3. Connect GitHub repository
4. Add environment variables di Vercel dashboard
5. Deploy

### Deploy Frontend ke Vercel

1. Di Vercel, import repository baru
2. Framework: Vite
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Add environment variable: `VITE_API_URL`
6. Deploy

## 📝 Penggunaan

1. **Register**: Klik "Daftar" dan buat akun baru
2. **Login**: Masuk dengan email dan password
3. **Tambah Produk**: Klik tombol "Kelola Produk" (hanya untuk user yang login)
4. **Edit Produk**: Klik "Edit" pada produk di halaman kelola
5. **Hapus Produk**: Klik "Hapus" untuk menghapus produk
6. **Logout**: Klik nama user di navbar → Logout

## 🛠️ Teknologi

### Frontend
- React 18.2
- Vite 5.0
- React Router DOM 6.20
- Axios
- CSS3 (Custom styling dengan CSS Variables)

### Backend
- Node.js & Express
- Supabase (PostgreSQL)
- JWT Authentication
- bcryptjs (Password hashing)
- CORS
- dotenv

## 🔐 Security Tips

- Jangan commit file `.env`
- Gunakan environment variables untuk sensitive data
- Enable Row Level Security (RLS) di Supabase untuk production
- Validate semua input di server
- Gunakan HTTPS di production
- Hash password dengan bcryptjs

## 🐛 Troubleshooting

**Error: Cannot GET /api/products**
- Pastikan backend sudah running di port 5000
- Check CORS configuration

**Error: Supabase connection failed**
- Pastikan credentials di .env benar
- Test koneksi Supabase di dashboard

**Image tidak muncul**
- Pastikan URL image valid dan accessible
- Periksa CORS settings Supabase

**Token invalid error**
- Clear localStorage dan login ulang
- Pastikan JWT_SECRET sama di server

## 📚 Dokumentasi Lebih Lanjut

- [AUTH_SETUP.md](./AUTH_SETUP.md) - Database users setup
- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Database schema & queries
- [QUICKSTART.md](./QUICKSTART.md) - Panduan cepat setup
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - Complete API reference

## 👨‍💻 Pengembangan Lebih Lanjut

Ideas untuk improvement:
- ✨ Fitur search dan filter advanced
- 🏷️ Diskon & promo codes
- ⭐ Rating & review produk
- 🛒 Shopping cart functionality
- 💳 Payment gateway integration
- 📦 Order tracking
- 📊 Admin dashboard dengan analytics
- 📱 Mobile app (React Native)

## 📄 Lisensi

Project ini bebas digunakan untuk keperluan pribadi atau komersial.

Dibuat dengan ❤️ untuk Toko Pakaian
