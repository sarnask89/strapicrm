#!/usr/bin/env node

/**
 * Fix duplicate index error in Strapi database
 * 
 * This script removes duplicate indexes that cause migration errors
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');

console.log('🔧 Fixing duplicate index issue...');
console.log('');

if (!require('fs').existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  process.exit(1);
}

try {
  const db = new Database(DB_PATH);
  
  // Check for the problematic index
  const indexName = 'unique_uid';
  const tableName = 'ltb_st_module_parameter_items';
  
  // Check if table exists
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name=?
  `).get(tableName);
  
  if (!tableExists) {
    console.log(`✅ Table ${tableName} does not exist - no fix needed`);
    db.close();
    process.exit(0);
  }
  
  // Check if index exists
  const indexExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='index' AND name=?
  `).get(indexName);
  
  if (indexExists) {
    console.log(`⚠️  Index ${indexName} already exists`);
    console.log(`   Dropping existing index to allow migration to recreate it...`);
    
    // Drop the index
    try {
      db.prepare(`DROP INDEX IF EXISTS ${indexName}`).run();
      console.log(`   ✅ Dropped index ${indexName}`);
    } catch (error) {
      console.error(`   ❌ Error dropping index: ${error.message}`);
      db.close();
      process.exit(1);
    }
  } else {
    console.log(`✅ Index ${indexName} does not exist - no fix needed`);
  }
  
  // Also check for any other duplicate indexes on this table
  const allIndexes = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='index' AND tbl_name=?
  `).all(tableName);
  
  console.log('');
  console.log(`Indexes on ${tableName}:`);
  if (allIndexes.length === 0) {
    console.log('  (none)');
  } else {
    allIndexes.forEach(idx => console.log(`  - ${idx.name}`));
  }
  
  db.close();
  
  console.log('');
  console.log('========================================');
  console.log('✅ Fix complete!');
  console.log('========================================');
  console.log('');
  console.log('You can now try starting Strapi again:');
  console.log('  npm run develop');
  console.log('');
  
} catch (error) {
  console.error('');
  console.error('❌ Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}

