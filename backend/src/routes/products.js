const express = require('express');
const prisma = require('../lib/prisma');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const VALID_CATEGORIES = ['CHOCOLATE', 'GUMMIES', 'LOLLIPOPS', 'HARD_CANDY'];

// GET /api/products
router.get('/', async (req, res) => {
  const { category } = req.query;
  const where = category && VALID_CATEGORIES.includes(category) ? { category } : {};

  try {
    const products = await prisma.product.findMany({ where, orderBy: { createdAt: 'desc' } });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// POST /api/products — TODO: protect with authenticateToken + requireAdmin
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const { name, description, price, imageUrl, category, stock } = req.body;

  if (!name || price === undefined || !category || stock === undefined) {
    return res.status(400).json({ error: 'name, price, category, and stock are required' });
  }

  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `category must be one of: ${VALID_CATEGORIES.join(', ')}` });
  }

  try {
    const product = await prisma.product.create({
      data: { name, description, price: Number(price), imageUrl, category, stock: Number(stock) },
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PUT /api/products/:id — TODO: protect with authenticateToken + requireAdmin
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { name, description, price, imageUrl, category, stock } = req.body;

  if (category && !VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `category must be one of: ${VALID_CATEGORIES.join(', ')}` });
  }

  try {
    const product = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: Number(price) }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(category !== undefined && { category }),
        ...(stock !== undefined && { stock: Number(stock) }),
      },
    });
    res.json(product);
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' });
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE /api/products/:id — TODO: protect with authenticateToken + requireAdmin
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' });
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
