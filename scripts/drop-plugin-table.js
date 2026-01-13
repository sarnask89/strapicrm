#!/usr/bin/env node

/**
 * Drop the problematic plugin table to allow clean migration
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');

console.log('🔧 Dropping plugin table for clean migration...');
console.log('');

if (!require('fs').existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  process.exit(1);
}

try {
  const db = new Database(DB_PATH);
  
  const tableName = 'ltb_st_module_parameter_items';
  const indexName = 'unique_uid';
  
  // Check current state
  console.log('Current state:');
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name=?
  `).get(tableName);
  
  const indexExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='index' AND name=?
  `).get(indexName);
  
  console.log(`  Table ${tableName}: ${tableExists ? 'EXISTS' : 'does not exist'}`);
  console.log(`  Index ${indexName}: ${indexExists ? 'EXISTS' : 'does not exist'}`);
  console.log('');
  
  // Drop index first (if exists)
  if (indexExists) {
    console.log(`Dropping index ${indexName}...`);
    try {
      db.prepare(`DROP INDEX IF EXISTS ${indexName}`).run();
      console.log(`  ✅ Dropped`);
    } catch (error) {
      console.log(`  ⚠️  Error: ${error.message}`);
    }
  }
  
  // Drop table (if exists)
  if (tableExists) {
    console.log(`Dropping table ${tableName}...`);
    try {
      db.prepare(`DROP TABLE IF EXISTS ${tableName}`).run();
      console.log(`  ✅ Dropped`);
    } catch (error) {
      console.log(`  ⚠️  Error: ${error.message}`);
    }
  }
  
  // Also check for any other related tables
  console.log('');
  console.log('Checking for other ltb_* tables...');
  const allLtbTables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name LIKE 'ltb_%'
  `).all();
  
  if (allLtbTables.length > 0) {
    console.log(`  Found ${allLtbTables.length} ltb_* tables:`);
    allLtbTables.forEach(t => console.log(`    - ${t.name}`));
  } else {
    console.log('  No other ltb_* tables found');
  }
  
  // Verify everything is gone
  console.log('');
  console.log('Verifying cleanup...');
  const tableStillExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name=?
  `).get(tableName);
  
  const indexStillExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='index' AND name=?
  `).get(indexName);
  
  if (tableStillExists || indexStillExists) {
    console.log('  ⚠️  Warning: Some objects still exist');
    if (tableStillExists) console.log(`    - Table ${tableName} still exists`);
    if (indexStillExists) console.log(`    - Index ${indexName} still exists`);
  } else {
    console.log('  ✅ Table and index confirmed removed');
  }
  
  db.close();
  
  console.log('');
  console.log('========================================');
  console.log('✅ Cleanup complete!');
  console.log('========================================');
  console.log('');
  console.log('The table has been dropped. The plugin migration should');
  console.log('now be able to create it cleanly from scratch.');
  console.log('');
  console.log('Try starting Strapi again:');
  console.log('  npm run develop');
  console.log('');
  
} catch (error) {
  console.error('');
  console.error('❌ Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}

