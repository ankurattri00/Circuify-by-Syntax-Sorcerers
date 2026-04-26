// server.js — Circuify Backend
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { init } = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve frontend folder as static
app.use(express.static(path.join(__dirname, '../frontend')));

// ── Init DB first, then mount routes ─────────────────────────
init().then(() => {
  const authRoutes    = require('./routes/auth');
  const listingRoutes = require('./routes/listings');
  const messageRoutes = require('./routes/messages');
  const orderRoutes   = require('./routes/orders');

  app.use('/api/auth',     authRoutes);
  app.use('/api/listings', listingRoutes);
  app.use('/api/messages', messageRoutes);
  app.use('/api/orders',   orderRoutes);

  // Catch-all → index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
  });

  app.listen(PORT, () => {
    console.log(`\n✨ Circuify server running at http://localhost:${PORT}`);
    console.log(`   Mischief Managed!\n`);
  });
}).catch(err => {
  console.error('Failed to init DB:', err);
  process.exit(1);
});
