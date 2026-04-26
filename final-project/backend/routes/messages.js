// routes/messages.js
const express     = require('express');
const { prepare } = require('../db');
const auth        = require('../middleware/auth');

const router = express.Router();

// POST /api/messages
router.post('/', auth, (req, res) => {
  const { listing_id, message } = req.body;
  if (!listing_id || !message)
    return res.status(400).json({ error: 'listing_id and message required' });

  const listing = prepare('SELECT * FROM listings WHERE id = ?').get(Number(listing_id));
  if (!listing) return res.status(404).json({ error: 'Listing not found' });

  prepare('INSERT INTO messages (listing_id, sender_id, message) VALUES (?, ?, ?)')
    .run(Number(listing_id), req.user.id, message);
  res.status(201).json({ success: true });
});

// GET /api/messages/inbox
router.get('/inbox', auth, (req, res) => {
  const messages = prepare(`
    SELECT m.*, u.name AS sender_name, l.title AS listing_title
    FROM messages m
    JOIN users    u ON u.id = m.sender_id
    JOIN listings l ON l.id = m.listing_id
    WHERE l.seller_id = ?
    ORDER BY m.created_at DESC
  `).all(req.user.id);
  res.json({ messages });
});

module.exports = router;
