const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

function getCart(req) {
  if (!req.session.cart) req.session.cart = [];
  return req.session.cart;
}

// POST /api/cart/add
router.post('/add', async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId || quantity < 1) {
    return res.status(400).json({ error: 'productId and positive quantity are required' });
  }

  try {
    const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const cart = getCart(req);
    const existing = cart.find((i) => i.productId === Number(productId));
    const totalQty = existing ? existing.quantity + Number(quantity) : Number(quantity);

    if (totalQty > product.stock) {
      return res.status(400).json({ error: 'Not enough stock' });
    }

    if (existing) {
      existing.quantity += Number(quantity);
    } else {
      cart.push({ productId: Number(productId), quantity: Number(quantity) });
    }

    req.session.cart = cart;
    res.json(await enrichCart(cart));
  } catch (err) {
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

// GET /api/cart
router.get('/', async (req, res) => {
  const cart = getCart(req);
  try {
    res.json(await enrichCart(cart));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// PUT /api/cart/:productId
router.put('/:productId', async (req, res) => {
  const { quantity } = req.body;
  const productId = Number(req.params.productId);

  if (!quantity || quantity < 1) {
    return res.status(400).json({ error: 'quantity must be at least 1' });
  }

  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (Number(quantity) > product.stock) return res.status(400).json({ error: 'Not enough stock' });

    const cart = getCart(req);
    const item = cart.find((i) => i.productId === productId);
    if (!item) return res.status(404).json({ error: 'Item not in cart' });

    item.quantity = Number(quantity);
    req.session.cart = cart;
    res.json(await enrichCart(cart));
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// DELETE /api/cart/:productId
router.delete('/:productId', async (req, res) => {
  const productId = Number(req.params.productId);
  const cart = getCart(req);
  req.session.cart = cart.filter((i) => i.productId !== productId);
  try {
    res.json(await enrichCart(req.session.cart));
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

// DELETE /api/cart
router.delete('/', async (req, res) => {
  req.session.cart = [];
  res.json({ items: [], grandTotal: '0.00' });
});

async function enrichCart(cart) {
  if (!cart.length) return { items: [], grandTotal: '0.00' };

  const products = await prisma.product.findMany({
    where: { id: { in: cart.map((i) => i.productId) } },
  });

  const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

  let grandTotal = 0;
  const items = cart.map((item) => {
    const p = productMap[item.productId];
    const subtotal = p ? Number(p.price) * item.quantity : 0;
    grandTotal += subtotal;
    return {
      productId: item.productId,
      name: p?.name,
      price: p?.price,
      imageUrl: p?.imageUrl,
      quantity: item.quantity,
      subtotal: subtotal.toFixed(2),
    };
  });

  return { items, grandTotal: grandTotal.toFixed(2) };
}

module.exports = router;
