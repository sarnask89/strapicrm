#!/usr/bin/env node

/**
 * Fix plugin migration index issue
 * 
 * This script fixes the duplicate index error by ensuring the index
 * is properly dropped before migration attempts to create it
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');

console.log('🔧 Fixing plugin migration index issue...');
console.log('');

if (!require('fs').existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  process.exit(1);
}

try {
  const db = new Database(DB_PATH);
  
  const indexName = 'unique_uid';
  const tableName = 'ltb_st_module_parameter_items';
  
  // Step 1: Drop the index if it exists (even if table doesn't)
  console.log('Step 1: Checking for orphaned index...');
  const indexExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='index' AND name=?
  `).get(indexName);
  
  if (indexExists) {
    console.log(`   ⚠️  Found index: ${indexName}`);
    try {
      db.prepare(`DROP INDEX IF EXISTS ${indexName}`).run();
      console.log(`   ✅ Dropped index ${indexName}`);
    } catch (error) {
      console.log(`   ⚠️  Could not drop index: ${error.message}`);
    }
  } else {
    console.log(`   ✅ Index ${indexName} does not exist`);
  }
  
  // Step 2: Check if table exists
  console.log('');
  console.log('Step 2: Checking table...');
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name=?
  `).get(tableName);
  
  if (tableExists) {
    console.log(`   ✅ Table ${tableName} exists`);
    
    // Check all indexes on this table
    const tableIndexes = db.prepare(`
      SELECT name FROM sqlite_master 
      WHERE type='index' AND tbl_name=?
    `).all(tableName);
    
    console.log(`   Indexes on table: ${tableIndexes.length}`);
    tableIndexes.forEach(idx => console.log(`     - ${idx.name}`));
    
    // If unique_uid exists on the table, drop it
    if (tableIndexes.some(idx => idx.name === indexName)) {
      console.log(`   ⚠️  Dropping ${indexName} from table...`);
      try {
        db.prepare(`DROP INDEX IF EXISTS ${indexName}`).run();
        console.log(`   ✅ Dropped ${indexName}`);
      } catch (error) {
        console.log(`   ⚠️  Error: ${error.message}`);
      }
    }
  } else {
    console.log(`   ℹ️  Table ${tableName} does not exist (will be created by migration)`);
  }
  
  // Step 3: Check internal migrations table
  console.log('');
  console.log('Step 3: Checking migration state...');
  try {
    const migrations = db.prepare(`
      SELECT name, time FROM strapi_migrations_internal 
      WHERE name LIKE '%ltb%' OR name LIKE '%module_parameter%'
      ORDER BY time DESC
    `).all();
    
    if (migrations.length > 0) {
      console.log(`   Found ${migrations.length} related migrations:`);
      migrations.forEach(m => {
        console.log(`     - ${m.name} (${new Date(m.time).toISOString()})`);
      });
    } else {
      console.log('   No related migrations found in strapi_migrations_internal');
    }
  } catch (error) {
    console.log(`   ⚠️  Could not check migrations: ${error.message}`);
  }
  
  db.close();
  
  console.log('');
  console.log('========================================');
  console.log('✅ Fix complete!');
  console.log('========================================');
  console.log('');
  console.log('The index has been removed. Strapi migration should now');
  console.log('be able to create it properly.');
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

