#!/usr/bin/env node

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');
const db = new Database(DB_PATH);

// Check size of Content Manager configurations
const configs = db.prepare(`
  SELECT key, LENGTH(value) as size FROM strapi_core_store_settings 
  WHERE key LIKE 'plugin_content_manager_configuration_content_types::%'
`).all();

let totalSize = 0;
console.log('Content Manager Configuration Sizes:');
console.log('');

configs.forEach(c => {
  const uid = c.key.replace('plugin_content_manager_configuration_content_types::', '');
  const sizeKB = (c.size / 1024).toFixed(2);
  totalSize += c.size;
  console.log(`  ${uid}: ${sizeKB} KB`);
});

console.log('');
console.log(`Total size: ${(totalSize / 1024).toFixed(2)} KB (${(totalSize / 1024 / 1024).toFixed(2)} MB)`);

// Check if any config is unusually large
const largeConfigs = configs.filter(c => c.size > 100000); // > 100KB
if (largeConfigs.length > 0) {
  console.log('');
  console.log('⚠️  Large configurations found (>100KB):');
  largeConfigs.forEach(c => {
    const uid = c.key.replace('plugin_content_manager_configuration_content_types::', '');
    console.log(`  ${uid}: ${(c.size / 1024).toFixed(2)} KB`);
  });
}

db.close();

