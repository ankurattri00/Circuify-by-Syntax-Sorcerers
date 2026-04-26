// routes/auth.js
const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { prepare } = require('../db');

const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'circuify_secret_mischief_managed';

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email and password required' });

  const existing = prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hash   = bcrypt.hashSync(password, 10);
  const result = prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)').run(name, email, hash);

  const user  = { id: result.lastInsertRowid, name, email };
  const token = jwt.sign(user, SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });

  const row = prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row) return res.status(401).json({ error: 'Invalid credentials' });

  if (!bcrypt.compareSync(password, row.password))
    return res.status(401).json({ error: 'Invalid credentials' });

  const user  = { id: row.id, name: row.name, email: row.email };
  const token = jwt.sign(user, SECRET, { expiresIn: '7d' });
  res.json({ token, user });
});

module.exports = router;
