#!/usr/bin/env node

/**
 * Force fix duplicate index issue
 * 
 * This script aggressively removes the index and any related objects
 * to allow the migration to run cleanly
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');

console.log('🔧 Force fixing duplicate index issue...');
console.log('');

if (!require('fs').existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  process.exit(1);
}

try {
  const db = new Database(DB_PATH);
  
  const indexName = 'unique_uid';
  const tableName = 'ltb_st_module_parameter_items';
  
  // Force drop index multiple ways
  console.log('Step 1: Force dropping index...');
  const dropCommands = [
    `DROP INDEX IF EXISTS ${indexName}`,
    `DROP INDEX IF EXISTS "${indexName}"`,
    `DROP INDEX IF EXISTS [${indexName}]`,
  ];
  
  for (const cmd of dropCommands) {
    try {
      db.prepare(cmd).run();
      console.log(`   ✅ Executed: ${cmd}`);
    } catch (error) {
      // Ignore errors - index might not exist
    }
  }
  
  // Check all indexes that might be related
  console.log('');
  console.log('Step 2: Checking for related indexes...');
  const allIndexes = db.prepare(`
    SELECT name, sql, tbl_name FROM sqlite_master 
    WHERE type='index' 
    AND (name LIKE '%unique_uid%' OR name LIKE '%ltb_st_module_parameter%')
  `).all();
  
  if (allIndexes.length > 0) {
    console.log(`   Found ${allIndexes.length} related indexes:`);
    for (const idx of allIndexes) {
      console.log(`     - ${idx.name} (table: ${idx.tbl_name || 'N/A'})`);
      try {
        db.prepare(`DROP INDEX IF EXISTS ${idx.name}`).run();
        console.log(`       ✅ Dropped`);
      } catch (error) {
        console.log(`       ⚠️  Could not drop: ${error.message}`);
      }
    }
  } else {
    console.log('   ✅ No related indexes found');
  }
  
  // If table exists, drop it and let migration recreate it
  console.log('');
  console.log('Step 3: Checking table...');
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name=?
  `).get(tableName);
  
  if (tableExists) {
    console.log(`   ⚠️  Table ${tableName} exists`);
    console.log(`   ℹ️  If migration still fails, you may need to drop this table`);
    console.log(`   ℹ️  and let the migration recreate it.`);
    console.log(`   ℹ️  To do this manually, run:`);
    console.log(`   ℹ️  DROP TABLE IF EXISTS ${tableName};`);
  } else {
    console.log(`   ✅ Table ${tableName} does not exist (will be created)`);
  }
  
  // Verify index is gone
  console.log('');
  console.log('Step 4: Verifying fix...');
  const indexStillExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='index' AND name=?
  `).get(indexName);
  
  if (indexStillExists) {
    console.log(`   ❌ Index ${indexName} still exists!`);
    console.log(`   ⚠️  This might require manual intervention.`);
  } else {
    console.log(`   ✅ Index ${indexName} confirmed removed`);
  }
  
  db.close();
  
  console.log('');
  console.log('========================================');
  console.log('✅ Force fix complete!');
  console.log('========================================');
  console.log('');
  console.log('If the error persists, try:');
  console.log('  1. Clear .cache directory: rm -rf .cache');
  console.log('  2. Try starting again: npm run develop');
  console.log('  3. If still fails, the plugin migration may need to be fixed');
  console.log('');
  
} catch (error) {
  console.error('');
  console.error('❌ Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}

