// db.js — SQLite via sql.js (pure JS, no Visual Studio / node-gyp needed)
const path      = require('path');
const fs        = require('fs');
const initSqlJs = require('sql.js');

const DB_PATH = path.join(__dirname, 'circuify.db');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE,
    password   TEXT    NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS listings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id   INTEGER NOT NULL,
    title       TEXT    NOT NULL,
    category    TEXT    NOT NULL DEFAULT 'Dragon Scale Metals',
    description TEXT    DEFAULT '',
    quantity    REAL    NOT NULL,
    unit        TEXT    NOT NULL DEFAULT 'Cauldrons',
    price       REAL    NOT NULL,
    location    TEXT    DEFAULT '',
    status      TEXT    NOT NULL DEFAULT 'active',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS messages (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id  INTEGER NOT NULL,
    sender_id   INTEGER NOT NULL,
    message     TEXT    NOT NULL,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS orders (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    buyer_id      INTEGER NOT NULL,
    listing_id    INTEGER NOT NULL,
    delivery_addr TEXT    NOT NULL,
    vault_number  TEXT    NOT NULL,
    signature     TEXT    NOT NULL,
    total_price   REAL    NOT NULL,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

let _db = null;

function persist() {
  const data = _db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function run(sql, params = []) {
  _db.run(sql, params);
  persist();
  const res = _db.exec('SELECT last_insert_rowid() as id');
  return { lastInsertRowid: res[0] ? res[0].values[0][0] : null };
}

function get(sql, params = []) {
  const stmt = _db.prepare(sql);
  stmt.bind(params);
  const row = stmt.step() ? stmt.getAsObject() : undefined;
  stmt.free();
  return row;
}

function all(sql, params = []) {
  const stmt = _db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

// prepare() returns an object with run/get/all — mirrors better-sqlite3 API
function prepare(sql) {
  return {
    run:  (...args) => run(sql, args.flat()),
    get:  (...args) => get(sql, args.flat()),
    all:  (...args) => all(sql, args.flat()),
  };
}

async function init() {
  if (_db) return;
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    _db = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    _db = new SQL.Database();
  }
  _db.run(SCHEMA);
  persist();
  console.log('🗃️  SQLite (sql.js) database ready');
}

module.exports = { init, prepare };
