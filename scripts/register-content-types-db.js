#!/usr/bin/env node

/**
 * ⚠️ WARNING: Direct Database Manipulation - USE AT YOUR OWN RISK
 * 
 * This script directly writes content type schemas to Strapi's database.
 * This is NOT officially supported and may break Strapi.
 * 
 * Usage: 
 *   1. STOP Strapi first!
 *   2. node scripts/register-content-types-db.js
 *   3. Restart Strapi
 */

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const PROJECT_ROOT = path.join(__dirname, '..');
const API_DIR = path.join(PROJECT_ROOT, 'src/api');

// Database path (SQLite default)
const DB_PATH = path.join(PROJECT_ROOT, '.tmp', 'data.db');

console.log('⚠️  WARNING: Direct Database Manipulation');
console.log('This script modifies Strapi database directly.');
console.log('This is NOT officially supported by Strapi.');
console.log('');
console.log('Make sure Strapi is STOPPED before running this script!');
console.log('Press Ctrl+C to cancel, or wait 5 seconds to continue...');
console.log('');

// Wait 5 seconds
setTimeout(() => {
  run();
}, 5000);

function loadSchemaFiles() {
  const schemas = {};
  const contentTypes = [
    'customer', 'device', 'invoice', 'subscription', 
    'support-ticket', 'remote-command', 'mikrotik-device'
  ];

  for (const ctName of contentTypes) {
    const schemaPath = path.join(API_DIR, ctName, 'content-types', ctName, 'schema.json');
    if (fs.existsSync(schemaPath)) {
      try {
        const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
        // Ensure UID is set
        if (!schema.uid) {
          schema.uid = `api::${ctName}.${ctName}`;
        }
        schemas[schema.uid] = schema;
        console.log(`✅ Loaded schema: ${ctName} (${schema.uid})`);
      } catch (error) {
        console.error(`❌ Failed to load ${ctName}:`, error.message);
      }
    } else {
      console.warn(`⚠️  Schema not found: ${schemaPath}`);
    }
  }

  return schemas;
}

function run() {
  console.log('');
  console.log('Starting database registration...');
  console.log('');

  // Check if database exists
  if (!fs.existsSync(DB_PATH)) {
    console.error(`❌ Database not found: ${DB_PATH}`);
    console.error('   Make sure Strapi has been started at least once.');
    process.exit(1);
  }

  // Load schemas
  const schemas = loadSchemaFiles();
  
  if (Object.keys(schemas).length === 0) {
    console.error('❌ No schemas loaded!');
    process.exit(1);
  }

  console.log('');
  console.log(`Found ${Object.keys(schemas).length} content type schemas`);
  console.log('');

  try {
    // Connect to database
    console.log('Connecting to database...');
    const db = new Database(DB_PATH);
    
    // Read current content types schema
    console.log('Reading current configuration...');
    const row = db.prepare(`
      SELECT * FROM core_store 
      WHERE key = 'strapi_content_types_schema'
    `).get();

    let currentSchema = {};
    if (row && row.value) {
      try {
        currentSchema = typeof row.value === 'string' 
          ? JSON.parse(row.value) 
          : row.value;
        console.log(`   Found ${Object.keys(currentSchema).length} existing content types`);
      } catch (e) {
        console.warn('   Warning: Could not parse existing schema, starting fresh');
      }
    } else {
      console.log('   No existing schema found, creating new one');
    }

    // Merge new schemas
    const updatedSchema = { ...currentSchema, ...schemas };
    
    console.log('');
    console.log(`Will register ${Object.keys(schemas).length} new content types:`);
    Object.keys(schemas).forEach(uid => {
      console.log(`   - ${uid}`);
    });
    console.log('');
    console.log('Total content types after update:', Object.keys(updatedSchema).length);
    console.log('');

    // Write to database
    console.log('Writing to database...');
    
    if (row) {
      // Update existing
      db.prepare(`
        UPDATE core_store 
        SET value = ? 
        WHERE key = 'strapi_content_types_schema'
      `).run(JSON.stringify(updatedSchema));
      console.log('✅ Updated existing configuration');
    } else {
      // Insert new
      // Get next ID
      const maxIdRow = db.prepare('SELECT MAX(id) as maxId FROM core_store').get();
      const nextId = (maxIdRow?.maxId || 0) + 1;
      
      db.prepare(`
        INSERT INTO core_store (id, key, value, type, environment, tag)
        VALUES (?, 'strapi_content_types_schema', ?, 'object', NULL, NULL)
      `).run(nextId, JSON.stringify(updatedSchema));
      console.log('✅ Created new configuration');
    }

    // Also update content manager configurations for each content type
    console.log('');
    console.log('Updating Content Manager configurations...');
    
    for (const [uid, schema] of Object.entries(schemas)) {
      const configKey = `plugin_content_manager_configuration_content_types::${uid}`;
      const configExists = db.prepare(`
        SELECT * FROM core_store WHERE key = ?
      `).get(configKey);

      if (!configExists) {
        const maxIdRow = db.prepare('SELECT MAX(id) as maxId FROM core_store').get();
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
          INSERT INTO core_store (id, key, value, type, environment, tag)
          VALUES (?, ?, ?, 'object', NULL, NULL)
        `).run(nextId, configKey, JSON.stringify(configValue));
        console.log(`   ✅ Created config for ${uid}`);
      }
    }

    db.close();
    console.log('');
    console.log('========================================');
    console.log('✅ Database update complete!');
    console.log('========================================');
    console.log('');
    console.log('Next steps:');
    console.log('1. Start Strapi: npm run develop');
    console.log('2. Check if content types are visible in Content-Type Builder');
    console.log('3. Test endpoints: curl http://localhost:1337/api/customers');
    console.log('');
    console.log('⚠️  If Strapi fails to start or shows errors,');
    console.log('   you may need to restore from backup.');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

