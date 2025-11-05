// const sqlite3 = require('sqlite3').verbose();
// const path = require('path');
import sqlite3 from 'sqlite3'
import path from 'path';

const DB_PATH = process.env.DATABASE_URL || path.join(process.cwd(), 'dev.db');

let db;
export function init() {
  if (db) return db;
  db = new sqlite3.Database(DB_PATH);
  // Create tables if not exists
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS intentions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      role TEXT,
      message TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS invites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      intention_id INTEGER,
      token TEXT UNIQUE,
      used INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      company TEXT,
      role TEXT,
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      active INTEGER DEFAULT 1
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS indications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_member_id INTEGER,
      to_member_id INTEGER,
      status TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS thanks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_member_id INTEGER,
      to_member_id INTEGER,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
  });
  return db;
}

// module.exports = { init };