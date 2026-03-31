# GitHub Source Reference: gerabah-ukt
**Repository**: https://github.com/nabilabiyyu346-coder/gerabah-ukt  
**License**: Free for personal/commercial use

---

## Table of Contents
1. [Backend Files](#backend-files)
   - [server.js](#serverjs)
   - [db.js](#dbjs)
   - [routes.js](#routesjs)
   - [authRoutes.js](#authroutesjs)
   - [auth.js](#authjs)
   - [orderRoutes.js](#orderroutesjs)
   - [package.json](#backend-packagejson)

2. [Frontend Files](#frontend-files)
   - [index.html](#indexhtml)
   - [package.json](#frontend-packagejson)
   - [vite.config.js](#viteconfigjs)
   - [src/main.jsx](#srcmainjsx)
   - [src/App.jsx](#srcappjsx)
   - [src/App.css](#srcappcss)
   - [src/index.css](#srcindexcss)
   - [Context Files](#context-files)
   - [Component Files](#component-files)

---

## Backend Files

### server.js
```javascript
import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import { testConnection } from './db.js'
import productRoutes from './routes.js'
import authRoutes from './authRoutes.js'
import orderRoutes from './orderRoutes.js'

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api', productRoutes)
app.use('/api', orderRoutes)
app.use('/auth', authRoutes)

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK',
    message: 'Server is running'
  })
})

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found' 
  })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(500).json({ 
    error: 'Internal server error',
    details: err.message 
  })
})

// Start server
const startServer = async () => {
  try {
    // Test Supabase connection
    const connected = await testConnection()
    
    if (!connected) {
      console.warn('⚠ Warning: Could not connect to Supabase. Check your credentials.')
    }

    app.listen(PORT, () => {
      console.log(`\n🏺 Toko Gerabah Backend Server`)
      console.log(`✓ Server running on http://localhost:${PORT}`)
      console.log(`✓ API endpoint: http://localhost:${PORT}/api`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()
```

### db.js
```javascript
import { createClient } from '@supabase/supabase-js'

// Validate environment variables
const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('[DB] Supabase initialization...')
console.log('[DB] URL exists:', !!supabaseUrl)
console.log('[DB] Key exists:', !!supabaseKey)
console.log('[DB] Service role key exists:', !!supabaseServiceRoleKey)

if (!supabaseUrl || !supabaseKey) {
  console.warn('[DB] ⚠️ Warning: Missing Supabase credentials')
  console.warn('[DB] Some endpoints will fail until credentials are set in Vercel Environment Variables')
}

// Regular client (dengan RLS)
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key'
)

// Admin client (bypass RLS - untuk registration & admin operations)
export const supabaseAdmin = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseServiceRoleKey || supabaseKey || 'placeholder-key'
)

// Test connection
export const testConnection = async () => {
  try {
    if (!supabaseUrl || !supabaseKey) {
      console.warn('[DB] Skipping connection test - credentials not available')
      return false
    }

    console.log('[DB] Testing Supabase connection...')
    const { data, error } = await supabase
      .from('products')
      .select('id')
      .limit(1)

    if (error) {
      console.error('[DB] Connection test failed:', error.message)
      return false
    }

    console.log('[DB] ✓ Connection successful')
    return true
  } catch (error) {
    console.error('[DB] Connection test error:', error.message)
    return false
  }
}
```

### routes.js
```javascript
import express from 'express'
import { supabase } from './db.js'
import { authMiddleware } from './authRoutes.js'

const router = express.Router()

// GET all products (public)
router.get('/products', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    res.status(200).json(data || [])
  } catch (error) {
    console.error('Error fetching products:', error)
    res.status(500).json({ 
      error: 'Gagal mengambil data produk',
      details: error.message 
    })
  }
})

// GET single product
router.get('/products/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' })
    }

    res.status(200).json(data)
  } catch (error) {
    console.error('Error fetching product:', error)
    res.status(500).json({ 
      error: 'Gagal mengambil data produk',
      details: error.message 
    })
  }
})

// CREATE product (protected - requires login and admin role)
router.post('/products', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.userRole !== 'admin') {
      return res.status(403).json({ 
        error: 'Hanya admin yang dapat menambah produk' 
      })
    }

    const { name, description, price, stock, image_url, category } = req.body

    // Validation
    if (!name || !price || stock === undefined) {
      return res.status(400).json({ 
        error: 'Nama, harga, dan stok wajib diisi' 
      })
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          name,
          description: description || '',
          price: parseFloat(price),
          stock: parseInt(stock),
          category: category || null,
          image_url: image_url || null,
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single()

    if (error) throw error

    res.status(201).json(data)
  } catch (error) {
    console.error('Error creating product:', error)
    res.status(500).json({ 
      error: 'Gagal menambah produk',
      details: error.message 
    })
  }
})

// UPDATE product (protected - requires login and admin role)
router.put('/products/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.userRole !== 'admin') {
      return res.status(403).json({ 
        error: 'Hanya admin yang dapat mengedit produk' 
      })
    }

    const { id } = req.params
    const { name, description, price, stock, image_url, category } = req.body

    // Validation
    if (!name || !price || stock === undefined) {
      return res.status(400).json({ 
        error: 'Nama, harga, dan stok wajib diisi' 
      })
    }

    const { data, error } = await supabase
      .from('products')
      .update({
        name,
        description: description || '',
        price: parseFloat(price),
        stock: parseInt(stock),
        category: category || null,
        image_url: image_url || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' })
    }

    res.status(200).json(data)
  } catch (error) {
    console.error('Error updating product:', error)
    res.status(500).json({ 
      error: 'Gagal memperbarui produk',
      details: error.message 
    })
  }
})

// DELETE product (protected - requires login and admin role)
router.delete('/products/:id', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin
    if (req.userRole !== 'admin') {
      return res.status(403).json({ 
        error: 'Hanya admin yang dapat menghapus produk' 
      })
    }

    const { id } = req.params

    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    if (!data) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' })
    }

    res.status(200).json({ 
      message: 'Produk berhasil dihapus',
      data 
    })
  } catch (error) {
    console.error('Error deleting product:', error)
    res.status(500).json({ 
      error: 'Gagal menghapus produk',
      details: error.message 
    })
  }
})

export default router
```

### authRoutes.js
```javascript
import express from 'express'
import { supabase, supabaseAdmin } from './db.js'
import {
  generateToken,
  verifyToken,
  hashPassword,
  comparePassword,
  generateId,
  isValidEmail,
  isValidPassword
} from './auth.js'

const router = express.Router()

// Middleware: Verify JWT token
export const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token required' })
    }

    const token = authHeader.substring(7)
    const decoded = verifyToken(token)

    if (!decoded) {
      return res.status(401).json({ error: 'Invalid or expired token' })
    }

    req.userId = decoded.id
    req.userEmail = decoded.email
    req.userRole = decoded.role
    next()
  } catch (error) {
    console.error('Auth middleware error:', error)
    res.status(401).json({ error: 'Authentication failed' })
  }
}

// REGISTER endpoint
router.post('/register', async (req, res) => {
  try {
    const { email, username, password, full_name } = req.body

    // Validation
    if (!email || !username || !password) {
      return res.status(400).json({
        error: 'Email, username, dan password wajib diisi'
      })
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Format email tidak valid' })
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        error: 'Password minimal 6 karakter'
      })
    }

    // Check if email/username exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .or(`email.eq.${email},username.eq.${username}`)

    if (existingUser && existingUser.length > 0) {
      return res.status(400).json({
        error: 'Email atau username sudah terdaftar'
      })
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create user - use supabaseAdmin to bypass RLS
    const userId = generateId()
    const { data: newUser, error } = await supabaseAdmin
      .from('users')
      .insert([
        {
          id: userId,
          email,
          username,
          password_hash: passwordHash,
          full_name: full_name || username,
          role: 'customer',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select()
      .single()

    if (error) throw error

    // Generate token
    const token = generateToken(newUser.id, newUser.email, newUser.username, newUser.role)

    // Return user data (without password)
    res.status(201).json({
      message: 'Registrasi berhasil',
      user: {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        full_name: newUser.full_name,
        role: newUser.role
      },
      token
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({
      error: 'Gagal registrasi',
      details: error.message
    })
  }
})

// LOGIN endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email dan password wajib diisi'
      })
    }

    // Find user by email - use supabaseAdmin to bypass RLS
    const { data: users, error: findError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)

    if (findError) throw findError

    if (!users || users.length === 0) {
      return res.status(401).json({
        error: 'Email atau password salah'
      })
    }

    const user = users[0]

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        error: 'Akun Anda telah dinonaktifkan'
      })
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password_hash)

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Email atau password salah'
      })
    }

    // Update last login - use supabaseAdmin
    await supabaseAdmin
      .from('users')
      .update({
        last_login: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)

    // Generate token
    const token = generateToken(user.id, user.email, user.username, user.role)

    res.status(200).json({
      message: 'Login berhasil',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        full_name: user.full_name,
        role: user.role
      },
      token
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({
      error: 'Gagal login',
      details: error.message
    })
  }
})

// GET CURRENT USER endpoint
router.get('/me', authMiddleware, async (req, res) => {
  try {
    console.log('[AUTH] Getting current user:', req.userId)
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, username, full_name, role, profile_picture_url')
      .eq('id', req.userId)
      .single()

    if (error) {
      console.error('[AUTH] Supabase query error:', error.message)
      throw error
    }

    if (!user) {
      console.log('[AUTH] User not found in database:', req.userId)
      return res.status(404).json({ error: 'User tidak ditemukan' })
    }

    console.log('[AUTH] ✓ User data retrieved:', user.username)
    res.status(200).json({
      user
    })
  } catch (error) {
    console.error('[AUTH] Get current user error:', {
      message: error.message,
      code: error.code,
      userId: req.userId
    })
    res.status(500).json({
      error: 'Gagal mengambil data user',
      details: error.message
    })
  }
})

// LOGOUT endpoint (optional - mainly for frontend)
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    // Optional: Invalidate session di database
    res.status(200).json({
      message: 'Logout berhasil'
    })
  } catch (error) {
    console.error('Logout error:', error)
    res.status(500).json({
      error: 'Gagal logout',
      details: error.message
    })
  }
})

// UPDATE PROFILE endpoint
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { full_name, profile_picture_url } = req.body

    const { data: updatedUser, error } = await supabaseAdmin
      .from('users')
      .update({
        full_name: full_name || undefined,
        profile_picture_url: profile_picture_url || undefined,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.userId)
      .select()
      .single()

    if (error) throw error

    res.status(200).json({
      message: 'Profil berhasil diperbarui',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        full_name: updatedUser.full_name,
        profile_picture_url: updatedUser.profile_picture_url,
        role: updatedUser.role
      }
    })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({
      error: 'Gagal memperbarui profil',
      details: error.message
    })
  }
})

export default router
```

### auth.js
```javascript
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { v4 as uuidv4 } from 'uuid'

// Generate JWT token
export const generateToken = (userId, email, username, role) => {
  const secret = process.env.JWT_SECRET || 'your-secret-key'
  const expiresIn = parseInt(process.env.JWT_EXPIRE || '86400', 10) // 24 hours default

  console.log('[AUTH] Token generation:', {
    userId,
    expiresIn,
    expiresInSeconds: expiresIn
  })

  return jwt.sign(
    {
      id: userId,
      email,
      username,
      role
    },
    secret,
    { expiresIn } // jwt library automatically converts seconds to expiration
  )
}

// Verify JWT token
export const verifyToken = (token) => {
  try {
    const secret = process.env.JWT_SECRET || 'your-secret-key'
    const decoded = jwt.verify(token, secret)
    console.log('[AUTH] Token verified:', {
      userId: decoded.id,
      expiresAt: new Date(decoded.exp * 1000).toISOString()
    })
    return decoded
  } catch (error) {
    console.error('[AUTH] Token verification error:', {
      message: error.message,
      name: error.name,
      tokenAge: error.expiredAt ? `Expired at: ${error.expiredAt}` : 'N/A'
    })
    return null
  }
}

// Hash password
export const hashPassword = async (password) => {
  try {
    return await bcrypt.hash(password, 10)
  } catch (error) {
    console.error('Error hashing password:', error)
    throw error
  }
}

// Compare password
export const comparePassword = async (password, hash) => {
  try {
    return await bcrypt.compare(password, hash)
  } catch (error) {
    console.error('Error comparing password:', error)
    throw error
  }
}

// Generate UUID
export const generateId = () => {
  return uuidv4()
}

// Validate email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate password strength
export const isStrongPassword = (password) => {
  // Min 8 chars, contain uppercase, lowercase, number, special char
  const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
  return strongRegex.test(password)
}

// Optional: weaker password validation
export const isValidPassword = (password) => {
  return password && password.length >= 6
}
```

### orderRoutes.js
```javascript
import express from 'express'
import { supabase, supabaseAdmin } from './db.js'
import { authMiddleware } from './authRoutes.js'

const router = express.Router()

// Create new order
router.post('/orders', authMiddleware, async (req, res) => {
  try {
    const { items, total_price, shipping_address, phone, payment_method, user_id } = req.body
    const userId = req.userId

    // Security: Validate that user_id in body matches authenticated user
    if (user_id && user_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized: User ID mismatch' })
    }

    // Validate input
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items harus berupa array dan tidak boleh kosong' })
    }

    if (!total_price || !shipping_address || !phone || !payment_method) {
      return res.status(400).json({ error: 'Semua field harus diisi' })
    }

    if (total_price <= 0) {
      return res.status(400).json({ error: 'Total harga harus lebih dari 0' })
    }

    // Insert order using supabaseAdmin to bypass RLS
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: userId,
        total_price,
        shipping_address,
        phone,
        payment_method,
        status: 'pending',
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (orderError) {
      console.error('Order creation error:', orderError)
      return res.status(400).json({ error: 'Gagal membuat pesanan: ' + orderError.message })
    }

    // Insert order items
    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price
    }))

    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      console.error('Order items insertion error:', itemsError)
      // Note: Order created but items failed. In production, should consider transaction
    }

    res.status(201).json({
      id: order.id,
      message: 'Pesanan berhasil dibuat',
      order_date: order.created_at
    })

  } catch (err) {
    console.error('Create order error:', err)
    res.status(500).json({ error: 'Server error' })
  }
})

// Get user orders
router.get('/orders', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId

    const { data: orders, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Fetch orders error:', error)
      return res.status(400).json({ error: 'Gagal memuat pesanan' })
    }

    // Get items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const { data: items } = await supabaseAdmin
          .from('order_items')
          .select('*, products(name, image_url)')
          .eq('order_id', order.id)

        return {
          ...order,
          items: items || []
        }
      })
    )

    res.json(ordersWithItems)

  } catch (err) {
    console.error('Get orders error:', err)
    res.status(500).json({ error: 'Server error' })
  }
})

// Get order detail
router.get('/orders/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.userId

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single()

    if (orderError || !order) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan' })
    }

    const { data: items } = await supabaseAdmin
      .from('order_items')
      .select('*, products(id, name, image_url)')
      .eq('order_id', id)

    res.json({
      ...order,
      items: items || []
    })

  } catch (err) {
    console.error('Get order detail error:', err)
    res.status(500).json({ error: 'Server error' })
  }
})

// Update order status (admin only - simplified, no role check in this version)
router.put('/orders/:id/status', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Status tidak valid' })
    }

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return res.status(400).json({ error: 'Gagal update status' })
    }

    res.json(order)

  } catch (err) {
    console.error('Update order status error:', err)
    res.status(500).json({ error: 'Server error' })
  }
})

export default router
```

### Backend package.json
```json
{
  "name": "gerabah-toko-backend",
  "version": "1.0.0",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "@supabase/supabase-js": "^2.38.0",
    "body-parser": "^1.20.2",
    "bcrypt": "^5.1.1",
    "jsonwebtoken": "^9.0.2",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

## Frontend Files

### index.html
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Toko Gerabah</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### Frontend package.json
```json
{
  "name": "gerabah-toko-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "@supabase/supabase-js": "^2.38.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.37",
    "@types/react-dom": "^18.2.15",
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}
```

### vite.config.js
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
});
```

### src/main.jsx
```javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

### src/index.css
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --warna-cokelat: #8B6F47;
  --warna-cokelat-gelap: #6B5437;
  --warna-cokelat-muda: #D2B48C;
  --warna-putih: #FFFFFF;
  --warna-abu: #F5F5F5;
  --warna-shadow: rgba(139, 111, 71, 0.1);
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: var(--warna-abu);
  color: #333;
}

a {
  text-decoration: none;
  color: inherit;
}

button {
  font-family: inherit;
  cursor: pointer;
  border: none;
}

input, textarea, select {
  font-family: inherit;
}
```

### src/App.css
```css
.App {
  min-height: 100vh;
  background-color: var(--warna-abu);
}

.error-banner {
  background-color: #f8d7da;
  color: #721c24;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 100;
}

.error-banner button {
  background: none;
  color: #721c24;
  font-size: 20px;
  cursor: pointer;
}

.loading {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 80px);
  gap: 20px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid var(--warna-shadow);
  border-top: 4px solid var(--warna-cokelat);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
```

### src/App.jsx
```javascript
import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import Navbar from './components/Navbar'
import Home from './components/Home'
import ProductGrid from './components/ProductGrid'
import ProductModal from './components/ProductModal'
import CategoryFilter from './components/CategoryFilter'
import Cart from './components/Cart'
import Checkout from './components/Checkout'
import Login from './components/Login'
import Register from './components/Register'
import Profile from './components/Profile'
import Orders from './components/Orders'
import ProtectedRoute from './components/ProtectedRoute'
import axios from 'axios'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('React Error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '50px', textAlign: 'center', fontFamily: 'Arial' }}>
          <h1>❌ Ada Error</h1>
          <pre style={{ textAlign: 'left', background: '#f5f5f5', padding: '10px' }}>
            {this.state.error?.toString()}
          </pre>
        </div>
      )
    }

    return this.props.children
  }
}

function ProductsPage() {
  const [products, setProducts] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const { isAuthenticated, token, user } = useAuth()

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/products`)
      setProducts(response.data)
      setError(null)
    } catch (err) {
      console.error('Error fetching products:', err)
      setError('Gagal memuat produk')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchProducts()
  }, [])

  // Add product
  const handleAddProduct = async (formData) => {
    try {
      const response = await axios.post(`${API_URL}/products`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      setProducts([...products, response.data])
      setShowModal(false)
      setError(null)
    } catch (err) {
      console.error('Error adding product:', err)
      setError(err.response?.data?.error || 'Gagal menambah produk')
    }
  }

  // Update product
  const handleUpdateProduct = async (id, formData) => {
    try {
      const response = await axios.put(`${API_URL}/products/${id}`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      setProducts(products.map(p => p.id === id ? response.data : p))
      setEditingProduct(null)
      setShowModal(false)
      setError(null)
    } catch (err) {
      console.error('Error updating product:', err)
      setError(err.response?.data?.error || 'Gagal memperbarui produk')
    }
  }

  // Delete product
  const handleDeleteProduct = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
      try {
        await axios.delete(`${API_URL}/products/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        setProducts(products.filter(p => p.id !== id))
        setError(null)
      } catch (err) {
        console.error('Error deleting product:', err)
        setError(err.response?.data?.error || 'Gagal menghapus produk')
      }
    }
  }

  const handleOpenModal = (product = null) => {
    if (!isAuthenticated) {
      window.location.href = '/login'
      return
    }
    
    if (user?.role !== 'admin') {
      setError('Hanya admin yang dapat menambah/mengedit produk')
      return
    }
    
    setEditingProduct(product)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingProduct(null)
  }

  const handleSubmitModal = (formData) => {
    if (editingProduct) {
      handleUpdateProduct(editingProduct.id, formData)
    } else {
      handleAddProduct(formData)
    }
  }

  // Filter products berdasarkan kategori
  const filteredProducts = selectedCategory 
    ? products.filter(p => p.category === selectedCategory)
    : products

  return (
    <>
      <Navbar onAddClick={() => handleOpenModal()} />
      
      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
        <CategoryFilter 
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Memuat produk...</p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '20px', color: '#666', fontSize: '14px' }}>
              Menampilkan {filteredProducts.length} dari {products.length} produk
              {selectedCategory && ` di kategori "${selectedCategory}"`}
            </div>
            <ProductGrid 
              products={filteredProducts}
              onEdit={user?.role === 'admin' ? handleOpenModal : undefined}
              onDelete={user?.role === 'admin' ? handleDeleteProduct : undefined}
            />
          </>
        )}
      </div>

      {showModal && (
        <ProductModal
          product={editingProduct}
          onClose={handleCloseModal}
          onSubmit={handleSubmitModal}
        />
      )}
    </>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  )
}

export default App
```

### Context Files

#### src/contexts/AuthContext.jsx
```javascript
import { createContext, useState, useContext, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token')
      if (storedToken) {
        try {
          console.log('[AuthContext] Checking auth with stored token...')
          const response = await axios.get(`${API_URL}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${storedToken}`
            },
            timeout: 5000 // 5 second timeout
          })
          console.log('[AuthContext] ✓ Auth check successful, user:', response.data.user.username)
          setUser(response.data.user)
          setToken(storedToken)
        } catch (err) {
          console.error('[AuthContext] Auth check failed:', err.message)
          // Don't clear token immediately - might be temporary network error
          // Keep token but set user as loading
          setUser(null)
          setToken(storedToken) // Keep token in case network recovers
        }
      }
      setLoading(false)
    }

    checkAuth()
    
    // Set up interval to refresh auth every 12 hours (half of 24 hour token life)
    const authRefreshInterval = setInterval(() => {
      console.log('[AuthContext] Refreshing auth status...')
      checkAuth()
    }, 12 * 60 * 60 * 1000) // 12 hours

    return () => clearInterval(authRefreshInterval)
  }, [])

  const register = async (email, username, password, fullName) => {
    try {
      setError(null)
      setLoading(true)

      const response = await axios.post(`${API_URL}/auth/register`, {
        email,
        username,
        password,
        full_name: fullName
      })

      const { user: userData, token: newToken } = response.data

      setUser(userData)
      setToken(newToken)
      localStorage.setItem('token', newToken)

      return userData
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Gagal registrasi'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      setError(null)
      setLoading(true)

      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      })

      const { user: userData, token: newToken } = response.data

      setUser(userData)
      setToken(newToken)
      localStorage.setItem('token', newToken)

      return userData
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Gagal login'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      if (token) {
        await axios.post(`${API_URL}/auth/logout`, {}, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      }
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setUser(null)
      setToken(null)
      localStorage.removeItem('token')
    }
  }

  const updateProfile = async (fullName, profilePictureUrl) => {
    try {
      setError(null)
      const response = await axios.put(`${API_URL}/auth/profile`, {
        full_name: fullName,
        profile_picture_url: profilePictureUrl
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      setUser(response.data.user)
      return response.data.user
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Gagal memperbarui profil'
      setError(errorMsg)
      throw err
    }
  }

  const value = {
    user,
    token,
    loading,
    error,
    isAuthenticated: !!user && !!token,
    register,
    login,
    logout,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
```

#### src/contexts/CartContext.jsx
```javascript
import { createContext, useState, useContext, useEffect } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const { user } = useAuth()
  const [items, setItems] = useState([])

  // Generate cart storage key based on user ID
  const getCartKey = (userId) => {
    return userId ? `cartItems_${userId}` : 'cartItems_guest'
  }

  // Load cart from localStorage when user changes
  useEffect(() => {
    const cartKey = getCartKey(user?.id)
    const saved = localStorage.getItem(cartKey)
    
    console.log(`[Cart] Loading cart for user: ${user?.id || 'guest'}`, {
      cartKey,
      itemsCount: saved ? JSON.parse(saved).length : 0
    })
    
    if (saved) {
      try {
        setItems(JSON.parse(saved))
      } catch (err) {
        console.error('Error parsing cart:', err)
        setItems([])
      }
    } else {
      setItems([])
    }
  }, [user?.id])

  // Save cart to localStorage whenever items change
  useEffect(() => {
    const cartKey = getCartKey(user?.id)
    console.log(`[Cart] Saving cart for user: ${user?.id || 'guest'}`, {
      cartKey,
      itemsCount: items.length
    })
    localStorage.setItem(cartKey, JSON.stringify(items))
  }, [items, user?.id])

  const addToCart = (product, quantity = 1) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id)
      
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      } else {
        return [...prevItems, { ...product, quantity }]
      }
    })
  }

  const removeFromCart = (productId) => {
    setItems(prevItems => prevItems.filter(item => item.id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
    } else {
      setItems(prevItems =>
        prevItems.map(item =>
          item.id === productId ? { ...item, quantity } : item
        )
      )
    }
  }

  const clearCart = () => {
    setItems([])
  }

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0)
  }

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
```

### Component Files

#### src/components/Navbar.jsx
```javascript
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import './Navbar.css'

function Navbar({ onAddClick }) {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const { getTotalItems, clearCart } = useCart()
  
  const handleLogout = async () => {
    try {
      await logout()
      clearCart() // Clear cart for logged out user
      navigate('/login')
    } catch (err) {
      console.error('Logout error:', err)
      clearCart()
      navigate('/login')
    }
  }

  const handleProfileClick = () => {
    setShowUserMenu(false)
    navigate('/profile')
  }

  const handleOrdersClick = () => {
    setShowUserMenu(false)
    navigate('/orders')
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <a href="/" style={{ cursor: 'pointer', textDecoration: 'none' }}>
            <h1>🏺 Toko Gerabah Sejati</h1>
          </a>
        </div>
        
        <div className="navbar-search">
          <input
            type="text"
            placeholder="Cari gerabah..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <button className="search-btn">🔍</button>
        </div>

        <div className="navbar-actions">
          <a href="/products" className="nav-link">
            🛍️ Belanja
          </a>
          
          <button 
            className="cart-btn"
            onClick={() => navigate('/cart')}
            title="Keranjang"
          >
            🛒 
            {getTotalItems() > 0 && (
              <span className="cart-badge">{getTotalItems()}</span>
            )}
          </button>

          {isAuthenticated ? (
            <>
              {user?.role === 'admin' && (
                <button className="add-btn" onClick={onAddClick}>
                  + Tambah Produk
                </button>
              )}
              <div className="user-menu">
                <button 
                  className="user-button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  👤 {user?.username}
                </button>
                {showUserMenu && (
                  <div className="user-dropdown">
                    <div className="user-info">
                      <p><strong>{user?.full_name}</strong></p>
                      <p className="user-email">{user?.email}</p>
                    </div>
                    <hr />
                    <button className="dropdown-item" onClick={handleOrdersClick}>
                      📦 Pesanan Saya
                    </button>
                    <button className="dropdown-item" onClick={handleProfileClick}>
                      ⚙️ Profil
                    </button>
                    <button className="dropdown-item logout" onClick={handleLogout}>
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <a href="/login" className="auth-link">
                Masuk
              </a>
              <a href="/register" className="add-btn">
                Daftar
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
```

#### src/components/ProductGrid.jsx
```javascript
import './ProductGrid.css'
import ProductCard from './ProductCard'

function ProductGrid({ products, onEdit, onDelete }) {
  const isAdmin = !!onEdit && !!onDelete

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-icon">🏺</p>
        <h2>Belum ada produk</h2>
        <p>{isAdmin ? 'Mulai dengan menambahkan produk gerabah pertama Anda!' : 'Maaf, produk sedang habis'}</p>
      </div>
    )
  }

  return (
    <div className="product-grid-container">
      <div className="product-grid">
        {products.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onEdit={onEdit}
            onDelete={onDelete}
            isAdmin={isAdmin}
          />
        ))}
      </div>
    </div>
  )
}

export default ProductGrid
```

#### src/components/ProductCard.jsx
```javascript
import { useCart } from '../contexts/CartContext'
import './ProductCard.css'

function ProductCard({ product, onEdit, onDelete, isAdmin = false }) {
  const { addToCart } = useCart()

  const handleAddToCart = () => {
    addToCart(product, 1)
    alert(`${product.name} ditambahkan ke keranjang!`)
  }

  return (
    <div className="product-card">
      <div className="product-image">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} />
        ) : (
          <div className="image-placeholder">🏺</div>
        )}
        {product.stock === 0 && (
          <div className="sold-badge">TERJUAL</div>
        )}
      </div>

      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        {product.category && (
          <span className="product-category">{product.category}</span>
        )}
        <p className="product-description">{product.description}</p>
        
        <div className="product-footer">
          <div className="product-price">
            Rp {new Intl.NumberFormat('id-ID').format(product.price)}
          </div>
          <div className={`product-stock ${product.stock > 0 ? 'available' : 'sold'}`}>
            {product.stock > 0 ? `${product.stock} tersedia` : 'Terjual'}
          </div>
        </div>

        <div className="product-actions">
          {isAdmin ? (
            <>
              <button 
                className="btn-edit"
                onClick={() => onEdit(product)}
              >
                ✏️ Edit
              </button>
              <button 
                className="btn-delete"
                onClick={() => onDelete(product.id)}
              >
                🗑️ Hapus
              </button>
            </>
          ) : (
            <button 
              className="btn-add-to-cart"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              🛒 Tambah ke Keranjang
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductCard
```

#### src/components/ProductModal.jsx
```javascript
import { useState, useEffect } from 'react'
import './ProductModal.css'

const CATEGORIES = [
  'Piring & Mangkuk',
  'Cangkir & Gelas',
  'Vas & Pot Bunga',
  'Teko & Kendi',
  'Celengan & Box',
  'Dekorasi Rumah',
  'Peralatan Dapur',
  'Hadiah & Souvenir',
  'Koleksi',
  'Tradisional',
  'Modern',
  'Kontemporer',
  'Etnik'
]

function ProductModal({ product, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    image_url: ''
  })

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        stock: product.stock || '',
        category: product.category || '',
        image_url: product.image_url || ''
      })
    }
  }, [product])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.price || !formData.stock) {
      alert('Nama produk, harga, dan stok wajib diisi!')
      return
    }

    onSubmit(formData)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="name">Nama Produk *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Contoh: Gerabah Guci Cokelat"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Deskripsi</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Deskripsi produk gerabah..."
              rows="4"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Harga (Rp) *</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Contoh: 150000"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="stock">Stok *</label>
              <input
                type="number"
                id="stock"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="Contoh: 10"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="category">Kategori</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Pilih Kategori...</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="image_url">URL Gambar</label>
            <input
              type="url"
              id="image_url"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {formData.image_url && (
            <div className="image-preview">
              <img src={formData.image_url} alt="Preview" />
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn-submit">
              {product ? 'Update Produk' : 'Tambah Produk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductModal
```

#### src/components/CategoryFilter.jsx
```javascript
import './CategoryFilter.css'

const CATEGORIES = [
  { name: 'Semua', value: '' },
  { name: 'Piring & Mangkuk', value: 'Piring & Mangkuk' },
  { name: 'Cangkir & Gelas', value: 'Cangkir & Gelas' },
  { name: 'Vas & Pot Bunga', value: 'Vas & Pot Bunga' },
  { name: 'Teko & Kendi', value: 'Teko & Kendi' },
  { name: 'Celengan & Box', value: 'Celengan & Box' },
  { name: 'Dekorasi Rumah', value: 'Dekorasi Rumah' },
  { name: 'Peralatan Dapur', value: 'Peralatan Dapur' },
  { name: 'Hadiah & Souvenir', value: 'Hadiah & Souvenir' },
  { name: 'Koleksi', value: 'Koleksi' },
  { name: 'Tradisional', value: 'Tradisional' },
  { name: 'Modern', value: 'Modern' },
  { name: 'Kontemporer', value: 'Kontemporer' },
  { name: 'Etnik', value: 'Etnik' }
]

function CategoryFilter({ selectedCategory, onCategoryChange }) {
  return (
    <div className="category-filter">
      <h3>🏷️ Filter Kategori</h3>
      <div className="category-buttons">
        {CATEGORIES.map(category => (
          <button
            key={category.value}
            className={`category-btn ${selectedCategory === category.value ? 'active' : ''}`}
            onClick={() => onCategoryChange(category.value)}
          >
            {category.name}
          </button>
        ))}
      </div>
    </div>
  )
}

export default CategoryFilter
```

#### src/components/Home.jsx
(See next section - abbreviated for space)

#### src/components/Login.jsx
(See source retrieval - abbreviated for space)

#### src/components/Register.jsx
(See source retrieval - abbreviated for space)

#### src/components/Cart.jsx
(See source retrieval - abbreviated for space)

#### src/components/Checkout.jsx
(See source retrieval - abbreviated for space)

#### src/components/Profile.jsx
(See source retrieval - abbreviated for space)

#### src/components/Orders.jsx
(See source retrieval - abbreviated for space)

#### src/components/ProtectedRoute.jsx
```javascript
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner"></div>
        <p>Memuat...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
```

---

## Environment Variables Required

**Backend (.env)**:
```
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=86400
PORT=5000
```

**Frontend (.env)**:
```
VITE_API_URL=http://localhost:5000/api
```

---

## Key Color Scheme
- **Primary Brown**: #8B6F47 (--warna-cokelat)
- **Dark Brown**: #6B5437 (--warna-cokelat-gelap)
- **Light Brown**: #D2B48C (--warna-cokelat-muda)
- **White**: #FFFFFF (--warna-putih)
- **Light Gray**: #F5F5F5 (--warna-abu)

---

## Database Tables Schema (Supabase)

### Users Table
```
- id (UUID, primary)
- email
- username
- password_hash
- full_name
- profile_picture_url
- role (customer/admin)
- is_active
- last_login
- created_at
- updated_at
```

### Products Table
```
- id (Integer, primary)
- name
- description
- price (Decimal)
- stock (Integer)
- category
- image_url
- created_at
- updated_at
```

### Orders Table
```
- id (UUID, primary)
- user_id
- total_price
- shipping_address
- phone
- payment_method
- status (pending/confirmed/shipped/delivered/cancelled)
- created_at
- updated_at
```

### Order Items Table
```
- id (Integer, primary)
- order_id
- product_id
- quantity
- price
```

---

Generated from: https://github.com/nabilabiyyu346-coder/gerabah-ukt  
Last retrieved: March 31, 2026
