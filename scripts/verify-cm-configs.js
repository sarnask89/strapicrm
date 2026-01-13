#!/usr/bin/env node

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');
const db = new Database(DB_PATH);

const configs = db.prepare(`
  SELECT key FROM strapi_core_store_settings 
  WHERE key LIKE 'plugin_content_manager_configuration_content_types::%'
`).all();

console.log(`Content Manager configurations found: ${configs.length}`);
console.log('');
configs.forEach(c => {
  const uid = c.key.replace('plugin_content_manager_configuration_content_types::', '');
  console.log(`  ✅ ${uid}`);
});

db.close();

