#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const PROJECT_ROOT = path.join(__dirname, '..');
const API_DIR = path.join(PROJECT_ROOT, 'src/api');
const DB_PATH = path.join(PROJECT_ROOT, '.tmp', 'data.db');

console.log('Direct Database Registration Script');
console.log('====================================');
console.log('');

if (!fs.existsSync(DB_PATH)) {
  console.error('Database not found:', DB_PATH);
  process.exit(1);
}

const contentTypes = ['customer', 'device', 'invoice', 'subscription', 'support-ticket', 'remote-command', 'mikrotik-device'];
const schemas = {};

console.log('Loading schemas...');
for (const ctName of contentTypes) {
  const schemaPath = path.join(API_DIR, ctName, 'content-types', ctName, 'schema.json');
  if (fs.existsSync(schemaPath)) {
    try {
      const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
      schema.uid = schema.uid || `api::${ctName}.${ctName}`;
      schema.modelName = schema.modelName || ctName;
      schema.globalId = schema.globalId || (schema.info?.displayName || ctName.charAt(0).toUpperCase() + ctName.slice(1));
      schemas[schema.uid] = schema;
      console.log(`  ✅ ${ctName}`);
    } catch (e) {
      console.error(`  ❌ ${ctName}: ${e.message}`);
    }
  }
}

if (Object.keys(schemas).length === 0) {
  console.error('No schemas loaded!');
  process.exit(1);
}

console.log('');
console.log(`Loaded ${Object.keys(schemas).length} schemas`);
console.log('');

try {
  const db = Database(DB_PATH);
  
  const row = db.prepare('SELECT * FROM core_store WHERE key = ?').get('strapi_content_types_schema');
  let current = {};
  
  if (row && row.value) {
    current = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
    console.log(`Found ${Object.keys(current).length} existing content types`);
  }
  
  const updated = { ...current, ...schemas };
  const added = Object.keys(schemas).filter(uid => !current[uid]).length;
  
  console.log(`Adding ${added} new content types...`);
  
  if (row) {
    db.prepare('UPDATE core_store SET value = ? WHERE key = ?').run(JSON.stringify(updated), 'strapi_content_types_schema');
  } else {
    const maxId = db.prepare('SELECT MAX(id) as m FROM core_store').get()?.m || 0;
    db.prepare('INSERT INTO core_store (id, key, value, type) VALUES (?, ?, ?, ?)')
      .run(maxId + 1, 'strapi_content_types_schema', JSON.stringify(updated), 'object');
  }
  
  console.log('✅ Updated database');
  
  db.close();
  console.log('');
  console.log('Done! Start Strapi and test endpoints.');
  
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}

