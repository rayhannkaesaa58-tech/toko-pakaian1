import express from 'express';
import bcrypt from 'bcryptjs';
import db from './db.js';
import { generateToken, verifyToken } from './auth.js';

const router = express.Router();

// REGISTER
router.post('/auth/register', async (req, res) => {
  try {
    const { email, username, password, full_name } = req.body;

    if (!email || !username || !password || !full_name) {
      return res.status(400).json({ error: 'Semua field harus diisi' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await db
      .from('users')
      .insert([{ email, username, password: hashedPassword, full_name }])
      .select();

    if (error) {
      console.error('Register error:', error);
      return res.status(400).json({ error: error.message });
    }

    const token = generateToken(data[0].id);
    res.json({ token, user: data[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// LOGIN
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password harus diisi' });
    }

    const { data: users, error } = await db
      .from('users')
      .select('*')
      .eq('email', email);

    if (error || users.length === 0) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }

    const token = generateToken(user.id);
    res.json({ token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// GET ALL PRODUCTS
router.get('/products', async (req, res) => {
  try {
    const { data, error } = await db.from('products').select('*');

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET SINGLE PRODUCT
router.get('/products/:id', async (req, res) => {
  try {
    const { data, error } = await db
      .from('products')
      .select('*')
      .eq('id', req.params.id);

    if (error) throw error;

    if (data.length === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' });
    }

    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE PRODUCT (dengan authentikasi)
router.post('/products', verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock, category, image_url } = req.body;

    if (!name || !price || !stock) {
      return res.status(400).json({ error: 'Name, price, dan stock harus diisi' });
    }

    const { data, error } = await db
      .from('products')
      .insert([
        {
          user_id: req.userId,
          name,
          description,
          price,
          stock,
          category,
          image_url,
        },
      ])
      .select();

    if (error) throw error;

    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE PRODUCT
router.put('/products/:id', verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock, category, image_url } = req.body;

    const { data, error } = await db
      .from('products')
      .update({
        name,
        description,
        price,
        stock,
        category,
        image_url,
      })
      .eq('id', req.params.id)
      .select();

    if (error) throw error;

    if (data.length === 0) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' });
    }

    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE PRODUCT
router.delete('/products/:id', verifyToken, async (req, res) => {
  try {
    const { error } = await db
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Produk berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE ORDER (dengan authentikasi)
router.post('/orders', verifyToken, async (req, res) => {
  try {
    const { customer_name, customer_email, customer_phone, address, city, zip_code, total_price, items } = req.body;

    if (!customer_name || !customer_email || !address || !items || items.length === 0) {
      return res.status(400).json({ error: 'Data pesanan tidak lengkap' });
    }

    // Create order
    const { data: order, error: orderError } = await db
      .from('orders')
      .insert([{
        user_id: req.userId,
        customer_name,
        customer_email,
        customer_phone,
        address,
        city,
        zip_code,
        total_price,
        status: 'pending'
      }])
      .select();

    if (orderError) throw orderError;

    const orderId = order[0].id;

    // Create order items
    const orderItems = items.map(item => ({
      order_id: orderId,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price
    }));

    const { error: itemsError } = await db
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    res.json(order[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// GET ORDERS (user's orders)
router.get('/orders', verifyToken, async (req, res) => {
  try {
    const { data, error } = await db
      .from('orders')
      .select(`
        id,
        customer_name,
        customer_email,
        total_price,
        status,
        created_at,
        order_items(
          id,
          product_id,
          quantity,
          price
        )
      `)
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET SINGLE ORDER
router.get('/orders/:id', verifyToken, async (req, res) => {
  try {
    const { data, error } = await db
      .from('orders')
      .select(`
        id,
        customer_name,
        customer_email,
        customer_phone,
        address,
        city,
        zip_code,
        total_price,
        status,
        created_at,
        order_items(
          id,
          product_id,
          quantity,
          price
        )
      `)
      .eq('id', req.params.id)
      .eq('user_id', req.userId);

    if (error) throw error;

    if (data.length === 0) {
      return res.status(404).json({ error: 'Pesanan tidak ditemukan' });
    }

    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
