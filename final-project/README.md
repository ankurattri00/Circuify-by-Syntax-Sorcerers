# 🧙 Circuify — Full Stack Setup Guide

## Project Structure

```
circuify/
├── backend/
│   ├── server.js          # Express entry point
│   ├── db.js              # SQLite init + schema
│   ├── package.json
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   └── routes/
│       ├── auth.js        # POST /api/auth/signup, /api/auth/login
│       ├── listings.js    # GET/POST/DELETE /api/listings
│       ├── messages.js    # POST /api/messages, GET /api/messages/inbox
│       └── orders.js      # POST /api/orders, GET /api/orders/my
│
└── frontend/              # All your HTML/CSS/JS files go here
    ├── index.html
    ├── login.html
    ├── signup.html
    ├── role.html
    ├── buyer.html
    ├── seller.html
    ├── cart.html
    ├── checkout.html       ← updated (proper form IDs)
    ├── script.js           ← updated (API calls + cart + orders)
    ├── style.css
    ├── login.css
    ├── signup.css
    ├── role.css
    ├── cart.css
    ├── checkout.css
    ├── category.css
    └── categories/
        ├── category-dragon.html
        ├── category-herbology.html
        ├── category-muggle.html
        ├── category-parchment.html
        ├── category-phoenix.html
        ├── category-potion.html
        ├── category-robes.html
        └── category-stones.html

```

## Setup Steps

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Copy your frontend files
Put ALL your HTML/CSS/JS files inside the `frontend/` folder.
Use the updated `script.js`, `buyer.html`, and `checkout.html` from this package.

### 3. Start the server
```bash
cd backend
node server.js
# OR for auto-reload during development:
npx nodemon server.js
```

### 4. Open in browser
```
http://localhost:3000
```

The backend serves the frontend too — no separate server needed!

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/signup | ❌ | Register new user |
| POST | /api/auth/login | ❌ | Login, get JWT token |
| GET | /api/listings | ❌ | Get all active listings (filterable) |
| GET | /api/listings/my | ✅ | Seller's own listings |
| POST | /api/listings | ✅ | Create a new listing |
| DELETE | /api/listings/:id | ✅ | Delete own listing |
| POST | /api/messages | ✅ | Send owl to seller |
| GET | /api/messages/inbox | ✅ | Seller's received messages |
| POST | /api/orders | ✅ | Place order (checkout) |
| GET | /api/orders/my | ✅ | Buyer's order history |

## What Changed in Frontend Files

- **script.js** — API base changed from `http://localhost:3000/api` → `/api` (relative). Added cart functions, `handleAddToCart`, checkout form handler calls `/api/orders`.
- **buyer.html** — Added cart button with badge counter, updated styles to match dark theme.
- **checkout.html** — Form field IDs updated (`delivery-addr`, `vault-number`, `signature`) to match script.js. Removed inline `<script>`, now uses `script.js`.

## Database
SQLite file is auto-created at `backend/circuify.db` on first run. No setup needed!
