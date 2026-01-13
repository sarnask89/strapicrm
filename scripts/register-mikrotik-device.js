#!/usr/bin/env node

/**
 * Register mikrotik-device content type in Strapi database
 * 
 * This script registers the mikrotik-device content type so it appears
 * in Content Manager and API endpoints work.
 */

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const PROJECT_ROOT = path.join(__dirname, '..');
const DB_PATH = path.join(PROJECT_ROOT, '.tmp', 'data.db');
const SCHEMA_PATH = path.join(PROJECT_ROOT, 'src/api/mikrotik-device/content-types/mikrotik-device/schema.json');

console.log('═══════════════════════════════════════════════════════════════');
console.log('  Register mikrotik-device Content Type');
console.log('═══════════════════════════════════════════════════════════════');
console.log('');

// Check if database exists
if (!fs.existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  console.error('   Make sure Strapi has been started at least once.');
  process.exit(1);
}

// Check if schema exists
if (!fs.existsSync(SCHEMA_PATH)) {
  console.error(`❌ Schema not found: ${SCHEMA_PATH}`);
  process.exit(1);
}

// Load schema
const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
const uid = `api::mikrotik-device.mikrotik-device`;

if (!schema.uid) {
  schema.uid = uid;
}

console.log(`📋 Schema loaded: ${uid}`);
console.log(`   Display name: ${schema.info.displayName}`);
console.log(`   Collection: ${schema.collectionName}`);
console.log('');

try {
  const db = new Database(DB_PATH);
  
  // Check what tables exist
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log(`📊 Found ${tables.length} tables in database`);
  
  // Look for core_store or strapi_store
  const storeTable = tables.find(t => t.name.includes('store'));
  if (!storeTable) {
    console.error('❌ No store table found!');
    console.error('   Available tables:', tables.map(t => t.name).join(', '));
    db.close();
    process.exit(1);
  }
  
  console.log(`✅ Found store table: ${storeTable.name}`);
  console.log('');
  
  // Read current content types
  const storeKey = storeTable.name === 'core_store' ? 'strapi_content_types_schema' : 'strapi_content_types_schema';
  const row = db.prepare(`SELECT * FROM ${storeTable.name} WHERE key = ?`).get(storeKey);
  
  let currentSchema = {};
  if (row && row.value) {
    try {
      currentSchema = typeof row.value === 'string' 
        ? JSON.parse(row.value) 
        : row.value;
      console.log(`📦 Found ${Object.keys(currentSchema).length} existing content types`);
      
      if (currentSchema[uid]) {
        console.log(`⚠️  Content type ${uid} already exists!`);
        console.log('   Updating with latest schema...');
      }
    } catch (e) {
      console.warn('   Warning: Could not parse existing schema');
    }
  } else {
    console.log('   No existing schema found, creating new one');
  }
  
  // Merge schema
  const updatedSchema = { ...currentSchema, [uid]: schema };
  
  console.log('');
  console.log('💾 Writing to database...');
  
  if (row) {
    // Update existing
    db.prepare(`
      UPDATE ${storeTable.name} 
      SET value = ? 
      WHERE key = ?
    `).run(JSON.stringify(updatedSchema), storeKey);
    console.log('✅ Updated existing configuration');
  } else {
    // Insert new
    const maxIdRow = db.prepare(`SELECT MAX(id) as maxId FROM ${storeTable.name}`).get();
    const nextId = (maxIdRow?.maxId || 0) + 1;
    
    db.prepare(`
      INSERT INTO ${storeTable.name} (id, key, value, type, environment, tag)
      VALUES (?, ?, ?, 'object', NULL, NULL)
    `).run(nextId, storeKey, JSON.stringify(updatedSchema));
    console.log('✅ Created new configuration');
  }
  
  // Create Content Manager configuration
  console.log('');
  console.log('📝 Creating Content Manager configuration...');
  
  const configKey = `plugin_content_manager_configuration_content_types::${uid}`;
  const configExists = db.prepare(`
    SELECT * FROM ${storeTable.name} WHERE key = ?
  `).get(configKey);
  
  if (!configExists) {
    const maxIdRow = db.prepare(`SELECT MAX(id) as maxId FROM ${storeTable.name}`).get();
    const nextId = (maxIdRow?.maxId || 0) + 1;
    
    const configValue = {
      uid: uid,
      settings: {
        bulkable: true,
        filterable: true,
        searchable: true,
        pageSize: 10,
        mainField: 'id',
        defaultSortBy: 'id',
        defaultSortOrder: 'ASC'
      },
      metadatas: {},
      layouts: {
        list: [],
        edit: []
      }
    };
    
    db.prepare(`
      INSERT INTO ${storeTable.name} (id, key, value, type, environment, tag)
      VALUES (?, ?, ?, 'object', NULL, NULL)
    `).run(nextId, configKey, JSON.stringify(configValue));
    console.log(`   ✅ Created Content Manager config for ${uid}`);
  } else {
    console.log(`   ⏭️  Content Manager config already exists`);
  }
  
  db.close();
  
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('✅ Content type registered successfully!');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('');
  console.log('Next steps:');
  console.log('1. Restart Strapi: npm run develop');
  console.log('2. Check Content Manager - mikrotik-device should be visible');
  console.log('3. Test endpoint: curl http://localhost:1337/api/mikrotik-devices');
  console.log('4. Configure permissions in Settings → Users & Permissions');
  console.log('');
  
} catch (error) {
  console.error('');
  console.error('❌ Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}





