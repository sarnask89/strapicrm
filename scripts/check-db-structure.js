#!/usr/bin/env node

const Database = require('better-sqlite3');
const db = Database('.tmp/data.db');

const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('Tables in database:');
console.log(JSON.stringify(tables, null, 2));

if (tables.some(t => t.name === 'core_store')) {
  const rows = db.prepare('SELECT key FROM core_store LIMIT 10').all();
  console.log('\nSample core_store keys:');
  console.log(JSON.stringify(rows, null, 2));
}

db.close();

