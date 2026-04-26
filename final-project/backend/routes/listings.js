// routes/listings.js
const express     = require('express');
const { prepare } = require('../db');
const auth        = require('../middleware/auth');

const router = express.Router();

// GET /api/listings — public
router.get('/', (req, res) => {
  try {
    const { category, min_quantity, location } = req.query;

    // Step 1: listings fetch
    let sql = `SELECT * FROM listings WHERE status = 'active'`;
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (min_quantity) {
      sql += ' AND quantity >= ?';
      params.push(Number(min_quantity));
    }

    if (location) {
      sql += ' AND location LIKE ?';
      params.push('%' + location + '%');
    }

    sql += ' ORDER BY created_at DESC';

    const listings = prepare(sql).all(...params);

    // Step 2: users fetch
    const users = prepare('SELECT id, name FROM users').all();

    // Step 3: mapping
    const userMap = {};
    users.forEach(u => {
      userMap[String(u.id)] = u.name;
    });

    // Step 4: attach seller_name
    const finalListings = listings.map(l => ({
      ...l,
      seller_name: userMap[String(l.seller_id)] || "Unknown"
    }));

    res.json({ listings: finalListings });

  } catch (err) {
    console.error("Listings error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/listings/my
router.get('/my', auth, (req, res) => {
  const listings = prepare(
    'SELECT * FROM listings WHERE seller_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);
  res.json({ listings });
});

// POST /api/listings
router.post('/', auth, (req, res) => {
  const { title, category, description, quantity, unit, price, location } = req.body;
  if (!title || !quantity || !price)
    return res.status(400).json({ error: 'Title, quantity and price are required' });

  const result = prepare(`
    INSERT INTO listings (seller_id, title, category, description, quantity, unit, price, location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, title, category || 'Dragon Scale Metals', description || '',
         Number(quantity), unit || 'Cauldrons', Number(price), location || '');

  const listing = prepare('SELECT * FROM listings WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ listing });
});

// DELETE /api/listings/:id
router.delete('/:id', auth, (req, res) => {
  const listing = prepare('SELECT * FROM listings WHERE id = ?').get(Number(req.params.id));
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  if (listing.seller_id !== req.user.id)
    return res.status(403).json({ error: 'Not your listing' });

  prepare('DELETE FROM listings WHERE id = ?').run(Number(req.params.id));
  res.json({ success: true });
});

module.exports = router;
