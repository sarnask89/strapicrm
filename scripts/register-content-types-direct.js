#!/usr/bin/env node

/**
 * ⚠️ WARNING: Direct Database Manipulation - USE AT YOUR OWN RISK
 * 
 * This script directly writes content type schemas to Strapi's SQLite database.
 * This is NOT officially supported and may break Strapi.
 * 
 * Requirements:
 *   1. STOP Strapi first!
 *   2. better-sqlite3 must be installed (npm install better-sqlite3)
 *   3. Run: node scripts/register-content-types-direct.js
 *   4. Restart Strapi
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const API_DIR = path.join(PROJECT_ROOT, 'src/api');
const DB_PATH = path.join(PROJECT_ROOT, '.tmp', 'data.db');

console.log('⚠️  WARNING: Direct Database Manipulation');
console.log('==========================================');
console.log('This script modifies Strapi database directly.');
console.log('This is NOT officially supported by Strapi.');
console.log('');
console.log('CRITICAL: Make sure Strapi is STOPPED!');
console.log('');

// Check if database exists
if (!fs.existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  console.error('   Make sure Strapi has been started at least once to create the database.');
  process.exit(1);
}

// Check if Strapi is running
try {
  const http = require('http');
  const response = http.get('http://localhost:1337/admin', { timeout: 1000 }, () => {
    console.error('❌ Strapi appears to be running on port 1337!');
    console.error('   Please STOP Strapi before running this script.');
    process.exit(1);
  });
  response.on('error', () => {
    // Good - Strapi is not running
  });
  response.on('timeout', () => {
    response.destroy();
  });
} catch (e) {
  // Continue
}

console.log('✅ Database found');
console.log('✅ Strapi appears to be stopped');
console.log('');

// Load better-sqlite3
let Database;
try {
  Database = require('better-sqlite3');
} catch (e) {
  console.error('❌ better-sqlite3 not found!');
  console.error('   Install with: npm install better-sqlite3');
  process.exit(1);
}

// Load all schema files
function loadSchemas() {
  const schemas = {};
  const contentTypes = [
    'customer', 'device', 'invoice', 'subscription', 
    'support-ticket', 'remote-command', 'mikrotik-device', 'host-table-entry'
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
        // Ensure modelName and globalId
        if (!schema.modelName) {
          schema.modelName = ctName;
        }
        if (!schema.globalId) {
          schema.globalId = schema.info?.displayName || ctName.charAt(0).toUpperCase() + ctName.slice(1);
        }
        schemas[schema.uid] = schema;
        console.log(`✅ Loaded: ${ctName} (${schema.uid})`);
      } catch (error) {
        console.error(`❌ Failed to load ${ctName}:`, error.message);
      }
    } else {
      console.warn(`⚠️  Not found: ${schemaPath}`);
    }
  }

  return schemas;
}

console.log('Loading schema files...');
const schemas = loadSchemas();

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
  const db = Database(DB_PATH);
  
  // Enable foreign keys
  db.pragma('foreign_keys = ON');
  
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
      console.warn('   Warning: Could not parse existing schema');
    }
  } else {
    console.log('   No existing schema found');
  }

  // Merge new schemas (don't overwrite existing)
  const updatedSchema = { ...currentSchema };
  let added = 0;
  let skipped = 0;
  
  for (const [uid, schema] of Object.entries(schemas)) {
    if (updatedSchema[uid]) {
      console.log(`   ⚠️  ${uid} already exists, skipping`);
      skipped++;
    } else {
      updatedSchema[uid] = schema;
      added++;
    }
  }
  
  console.log('');
  console.log(`Will add ${added} new content types`);
  if (skipped > 0) {
    console.log(`   (${skipped} already exist, skipping)`);
  }
  console.log('');

  // Write to database
  console.log('Writing to database...');
  
  const transaction = db.transaction(() => {
    if (row) {
      // Update existing
      db.prepare(`
        UPDATE core_store 
        SET value = ? 
        WHERE key = 'strapi_content_types_schema'
      `).run(JSON.stringify(updatedSchema));
      console.log('   ✅ Updated strapi_content_types_schema');
    } else {
      // Insert new
      const maxIdRow = db.prepare('SELECT MAX(id) as maxId FROM core_store').get();
      const nextId = (maxIdRow?.maxId || 0) + 1;
      
      db.prepare(`
        INSERT INTO core_store (id, key, value, type, environment, tag)
        VALUES (?, 'strapi_content_types_schema', ?, 'object', NULL, NULL)
      `).run(nextId, JSON.stringify(updatedSchema));
      console.log('   ✅ Created strapi_content_types_schema');
    }

    // Create Content Manager configurations for each new content type
    console.log('   Creating Content Manager configurations...');
    let configCount = 0;
    
    for (const [uid, schema] of Object.entries(schemas)) {
      if (currentSchema[uid]) {
        continue; // Skip if already exists
      }
      
      const configKey = `plugin_content_manager_configuration_content_types::${uid}`;
      const configExists = db.prepare(`
        SELECT * FROM core_store WHERE key = ?
      `).get(configKey);

      if (!configExists) {
        const maxIdRow = db.prepare('SELECT MAX(id) as maxId FROM core_store').get();
        const nextId = (maxIdRow?.maxId || 0) + 1;
        
        // Create default config
        const configValue = {
          uid: uid,
          settings: {
            bulkable: true,
            filterable: true,
            searchable: true,
            pageSize: 10,
            mainField: schema.attributes && Object.keys(schema.attributes)[0] ? Object.keys(schema.attributes)[0] : 'id',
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
        configCount++;
      }
    }
    
    if (configCount > 0) {
      console.log(`   ✅ Created ${configCount} Content Manager configurations`);
    }
  });

  transaction();
  
  db.close();
  
  console.log('');
  console.log('========================================');
  console.log('✅ Database update complete!');
  console.log('========================================');
  console.log('');
  console.log(`Registered ${added} new content types:`);
  Object.entries(schemas).forEach(([uid, schema]) => {
    if (!currentSchema[uid]) {
      console.log(`   ✅ ${uid}`);
    }
  });
  console.log('');
  console.log('Next steps:');
  console.log('1. Start Strapi: source ~/.nvm/nvm.sh && nvm use 20 && npm run develop');
  console.log('2. Strapi should load and register the content types');
  console.log('3. Check Content-Type Builder in admin panel');
  console.log('4. Test endpoints: curl http://localhost:1337/api/customers');
  console.log('');
  console.log('⚠️  If Strapi fails to start or shows errors,');
  console.log('   you may need to restore the database from backup.');
  console.log('');

} catch (error) {
  console.error('');
  console.error('❌ Error:', error.message);
  if (error.stack) {
    console.error(error.stack);
  }
  process.exit(1);
}

