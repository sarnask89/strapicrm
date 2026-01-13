#!/usr/bin/env node

/**
 * Repair Content Manager Configurations
 * 
 * This script repairs/updates all Content Manager configurations to make them manageable.
 * It creates proper metadatas, layouts, and settings for all content types.
 * 
 * Usage:
 *   1. STOP Strapi first!
 *   2. node scripts/repair-content-manager.js
 *   3. Restart Strapi
 */

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const PROJECT_ROOT = path.join(__dirname, '..');
const API_DIR = path.join(PROJECT_ROOT, 'src/api');
const DB_PATH = path.join(PROJECT_ROOT, '.tmp', 'data.db');

console.log('🔧 Content Manager Repair Script');
console.log('==================================');
console.log('');
console.log('⚠️  WARNING: This will update Content Manager configurations in the database.');
console.log('Make sure Strapi is STOPPED before running this script!');
console.log('Press Ctrl+C to cancel, or wait 3 seconds to continue...');
console.log('');

setTimeout(() => {
  run();
}, 3000);

function loadAllSchemas() {
  const schemas = {};
  const apiDirs = fs.readdirSync(API_DIR, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name);

  for (const dirName of apiDirs) {
    const schemaPath = path.join(API_DIR, dirName, 'content-types', dirName, 'schema.json');
    if (fs.existsSync(schemaPath)) {
      try {
        const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
        if (!schema.uid) {
          schema.uid = `api::${dirName}.${dirName}`;
        }
        schemas[schema.uid] = schema;
        console.log(`✅ Loaded schema: ${dirName} (${schema.uid})`);
      } catch (error) {
        console.error(`❌ Failed to load ${dirName}:`, error.message);
      }
    }
  }

  return schemas;
}

function getFieldLabel(fieldName) {
  // Convert camelCase to Title Case
  return fieldName
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
}

function buildContentManagerConfig(uid, schema) {
  const attributes = schema.attributes || {};
  
  // Get non-relation, non-component fields for layouts
  const dataFields = Object.keys(attributes).filter(name => {
    const attr = attributes[name];
    return attr.type !== 'relation' && attr.type !== 'component' && attr.type !== 'dynamiczone';
  });

  // Get main field (first non-relation field, or 'id' as fallback)
  const mainField = dataFields[0] || 'id';
  
  // Build metadatas
  const metadatas = {};
  for (const [fieldName, attr] of Object.entries(attributes)) {
    const label = getFieldLabel(fieldName);
    const isString = attr.type === 'string' || attr.type === 'text' || attr.type === 'email';
    
    metadatas[fieldName] = {
      edit: {
        label: label,
        description: '',
        placeholder: '',
        visible: true,
        editable: true
      },
      list: {
        label: label,
        searchable: isString,
        sortable: true
      }
    };
  }

  // Build list layout (array of field names as strings)
  const listLayout = dataFields.slice(0, 10);

  // Build edit layout (array of rows, where each row is an array of field objects)
  // Each row should have total size <= 12
  const editLayout = [];
  let currentRow = [];
  let currentRowSize = 0;
  
  for (const fieldName of dataFields) {
    const fieldSize = 6; // Default size
    
    if (currentRowSize + fieldSize > 12) {
      // Start a new row
      editLayout.push(currentRow);
      currentRow = [{ name: fieldName, size: fieldSize }];
      currentRowSize = fieldSize;
    } else {
      // Add to current row
      currentRow.push({ name: fieldName, size: fieldSize });
      currentRowSize += fieldSize;
    }
  }
  
  // Add the last row if it has fields
  if (currentRow.length > 0) {
    editLayout.push(currentRow);
  }

  return {
    uid: uid,
    settings: {
      bulkable: true,
      filterable: true,
      searchable: true,
      pageSize: 10,
      mainField: mainField,
      defaultSortBy: 'id',
      defaultSortOrder: 'ASC'
    },
    metadatas: metadatas,
    layouts: {
      list: listLayout,
      edit: editLayout,
      editRelations: []
    }
  };
}

function run() {
  console.log('');
  console.log('Starting Content Manager repair...');
  console.log('');

  // Check if database exists
  if (!fs.existsSync(DB_PATH)) {
    console.error(`❌ Database not found: ${DB_PATH}`);
    console.error('   Make sure Strapi has been started at least once.');
    process.exit(1);
  }

  // Load all schemas
  const schemas = loadAllSchemas();
  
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
    
    let updated = 0;
    let created = 0;

    // Process each content type
    for (const [uid, schema] of Object.entries(schemas)) {
      const configKey = `plugin_content_manager_configuration_content_types::${uid}`;
      
      // Build proper Content Manager configuration
      const cmConfig = buildContentManagerConfig(uid, schema);
      
      // Check if config exists
      const existing = db.prepare(`
        SELECT * FROM strapi_core_store_settings WHERE key = ?
      `).get(configKey);

      if (existing) {
        // Update existing
        db.prepare(`
          UPDATE strapi_core_store_settings 
          SET value = ? 
          WHERE key = ?
        `).run(JSON.stringify(cmConfig), configKey);
        console.log(`   ✅ Updated CM config for ${uid}`);
        updated++;
      } else {
        // Create new (strapi_core_store_settings doesn't use id, just key)
        db.prepare(`
          INSERT OR REPLACE INTO strapi_core_store_settings (key, value, type, environment, tag)
          VALUES (?, ?, 'object', NULL, NULL)
        `).run(configKey, JSON.stringify(cmConfig));
        console.log(`   ✅ Created CM config for ${uid}`);
        created++;
      }
    }

    db.close();
    
    console.log('');
    console.log('========================================');
    console.log('✅ Content Manager repair complete!');
    console.log('========================================');
    console.log('');
    console.log(`Updated: ${updated} configurations`);
    console.log(`Created: ${created} configurations`);
    console.log(`Total: ${updated + created} content types`);
    console.log('');
    console.log('Next steps:');
    console.log('1. Start Strapi: source ~/.nvm/nvm.sh && nvm use 20 && npm run develop');
    console.log('2. Check Content Manager in admin panel');
    console.log('3. All content types should now be manageable with proper layouts');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

