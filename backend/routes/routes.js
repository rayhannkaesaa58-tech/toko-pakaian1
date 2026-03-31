import express from 'express';
import db from '../db.js';
import { verifyToken } from '../auth.js';

const router = express.Router();

// GET all products
router.get('/products', async (req, res) => {
  try {
    const { data, error } = await db.from('products').select('*');
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single product
router.get('/products/:id', async (req, res) => {
  try {
    const { data, error } = await db
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE product
router.post('/products', verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock, image_url, category } = req.body;
    const { data, error } = await db
      .from('products')
      .insert([
        {
          name,
          description,
          price,
          stock,
          image_url,
          category,
          user_id: req.userId,
        },
      ])
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE product
router.put('/products/:id', verifyToken, async (req, res) => {
  try {
    const { name, description, price, stock, image_url, category } = req.body;
    const { data, error } = await db
      .from('products')
      .update({ name, description, price, stock, image_url, category })
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE product
router.delete('/products/:id', verifyToken, async (req, res) => {
  try {
    const { error } = await db
      .from('products')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
