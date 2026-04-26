// routes/orders.js
const express     = require('express');
const { prepare } = require('../db');
const auth        = require('../middleware/auth');

const router = express.Router();

// POST /api/orders
router.post('/', auth, (req, res) => {
  const { listing_id, delivery_addr, vault_number, signature, total_price } = req.body;
  if (!listing_id || !delivery_addr || !vault_number || !signature)
    return res.status(400).json({ error: 'All checkout fields required' });

  const listing = prepare('SELECT * FROM listings WHERE id = ?').get(Number(listing_id));
  if (!listing) return res.status(404).json({ error: 'Listing not found' });

  const result = prepare(`
    INSERT INTO orders (buyer_id, listing_id, delivery_addr, vault_number, signature, total_price)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(req.user.id, Number(listing_id), delivery_addr, vault_number, signature,
         total_price || listing.price);

  prepare("UPDATE listings SET status = 'sold' WHERE id = ?").run(Number(listing_id));
  res.status(201).json({ order_id: result.lastInsertRowid, success: true });
});

// GET /api/orders/my
router.get('/my', auth, (req, res) => {
  const orders = prepare(`
    SELECT o.*, l.title AS listing_title, l.category, u.name AS seller_name
    FROM orders   o
    JOIN listings l ON l.id = o.listing_id
    JOIN users    u ON u.id = l.seller_id
    WHERE o.buyer_id = ?
    ORDER BY o.created_at DESC
  `).all(req.user.id);
  res.json({ orders });
});

module.exports = router;
