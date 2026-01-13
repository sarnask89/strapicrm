#!/usr/bin/env node

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');

if (!fs.existsSync(DB_PATH)) {
  console.error('Database not found:', DB_PATH);
  process.exit(1);
}

const db = Database(DB_PATH);

try {
  // Get all tables
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
  console.log('Tables found:');
  tables.forEach(t => console.log(`  - ${t.name}`));
  
  // Check for core_store specifically
  if (tables.some(t => t.name === 'core_store')) {
    console.log('\ncore_store table exists!');
    const count = db.prepare('SELECT COUNT(*) as count FROM core_store').get();
    console.log(`  Row count: ${count.count}`);
    
    const keys = db.prepare('SELECT key FROM core_store LIMIT 20').all();
    console.log('\nSample keys:');
    keys.forEach(k => console.log(`  - ${k.key}`));
    
    // Check for content types schema
    const ctRow = db.prepare('SELECT * FROM core_store WHERE key = ?').get('strapi_content_types_schema');
    if (ctRow) {
      console.log('\n✅ strapi_content_types_schema found!');
      const schema = typeof ctRow.value === 'string' ? JSON.parse(ctRow.value) : ctRow.value;
      console.log(`  Content types: ${Object.keys(schema).length}`);
      Object.keys(schema).forEach(uid => console.log(`    - ${uid}`));
    } else {
      console.log('\n❌ strapi_content_types_schema NOT found');
    }
  } else {
    console.log('\n❌ core_store table does NOT exist');
    console.log('This suggests the database may not be fully initialized.');
  }
} catch (error) {
  console.error('Error:', error.message);
}

db.close();

