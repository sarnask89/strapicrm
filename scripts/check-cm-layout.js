#!/usr/bin/env node

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');
const db = new Database(DB_PATH);

// Check a working plugin config to see the format
const pluginConfig = db.prepare(`
  SELECT value FROM strapi_core_store_settings 
  WHERE key = 'plugin_content_manager_configuration_content_types::plugin::upload.file'
`).get();

if (pluginConfig) {
  const val = typeof pluginConfig.value === 'string' ? JSON.parse(pluginConfig.value) : pluginConfig.value;
  console.log('Working plugin config layout format:');
  console.log(JSON.stringify(val.layouts, null, 2));
}

// Check our customer config
const customerConfig = db.prepare(`
  SELECT value FROM strapi_core_store_settings 
  WHERE key = 'plugin_content_manager_configuration_content_types::api::customer.customer'
`).get();

if (customerConfig) {
  const val = typeof customerConfig.value === 'string' ? JSON.parse(customerConfig.value) : customerConfig.value;
  console.log('\nOur customer config layout format:');
  console.log(JSON.stringify(val.layouts, null, 2));
}

db.close();

