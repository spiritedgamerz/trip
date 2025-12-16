import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'transactions.db');

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

// Promisify database methods with proper typing
export async function dbRun(sql: string, params?: any[]): Promise<sqlite3.RunResult> {
  return new Promise((resolve, reject) => {
    db.run(sql, params || [], function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

export async function dbGet(sql: string, params?: any[]): Promise<any> {
  return new Promise((resolve, reject) => {
    db.get(sql, params || [], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export async function dbAll(sql: string, params?: any[]): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params || [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Initialize database tables
export async function initDB() {
  // Transactions table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id TEXT UNIQUE NOT NULL,
      buyer_company TEXT NOT NULL,
      seller_company TEXT NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      cost_price REAL DEFAULT 0,
      selling_price REAL NOT NULL,
      total_amount REAL NOT NULL,
      total_cost REAL DEFAULT 0,
      total_profit REAL DEFAULT 0,
      currency TEXT DEFAULT 'USD',
      transaction_date TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_method TEXT,
      payment_completed_date TEXT,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Add new columns to existing table if they don't exist (for migration)
  try {
    await dbRun(`ALTER TABLE transactions ADD COLUMN cost_price REAL DEFAULT 0`);
  } catch (e: any) {
    // Column might already exist, ignore error
  }
  try {
    await dbRun(`ALTER TABLE transactions ADD COLUMN selling_price REAL DEFAULT 0`);
  } catch (e: any) {
    // Column might already exist, ignore error
  }
  try {
    await dbRun(`ALTER TABLE transactions ADD COLUMN total_cost REAL DEFAULT 0`);
  } catch (e: any) {
    // Column might already exist, ignore error
  }
  try {
    await dbRun(`ALTER TABLE transactions ADD COLUMN total_profit REAL DEFAULT 0`);
  } catch (e: any) {
    // Column might already exist, ignore error
  }
  try {
    await dbRun(`ALTER TABLE transactions ADD COLUMN payment_completed_date TEXT`);
  } catch (e: any) {
    // Column might already exist, ignore error
  }

  // Admin users table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      email TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create default admin if no admins exist
  const adminCount = await dbGet('SELECT COUNT(*) as count FROM admins');
  if (adminCount && (adminCount as any).count === 0) {
    const bcrypt = require('bcryptjs');
    const defaultPassword = await bcrypt.hash('admin123', 10);
    await dbRun(
      'INSERT INTO admins (username, password_hash, email) VALUES (?, ?, ?)',
      ['admin', defaultPassword, 'admin@example.com']
    );
    console.log('Default admin created: username=admin, password=admin123');
  }
}

export default db;

