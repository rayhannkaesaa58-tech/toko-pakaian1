import express from 'express';
import jwt from 'jsonwebtoken';
import { supabase } from '../server.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// GET all products
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;

    let query = supabase.from('products').select('*');

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE product (requires auth)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock, image_url, category, size, color } = req.body;

    if (!name || !price || !stock) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          name,
          description,
          price,
          stock,
          image_url,
          category,
          size,
          color,
          user_id: req.user.id,
          created_at: new Date(),
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'Product created successfully', product: data[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE product (requires auth)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock, image_url, category, size, color } = req.body;

    const { data: product, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this product' });
    }

    const { data, error } = await supabase
      .from('products')
      .update({
        name,
        description,
        price,
        stock,
        image_url,
        category,
        size,
        color,
        updated_at: new Date(),
      })
      .eq('id', req.params.id)
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Product updated successfully', product: data[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE product (requires auth)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { data: product, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this product' });
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
