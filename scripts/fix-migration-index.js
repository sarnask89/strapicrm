#!/usr/bin/env node

/**
 * Fix duplicate index error in Strapi database
 * 
 * This script removes orphaned indexes that cause migration errors
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');

console.log('🔧 Fixing migration index issue...');
console.log('');

if (!require('fs').existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  process.exit(1);
}

try {
  const db = new Database(DB_PATH);
  
  const indexName = 'unique_uid';
  
  // Check if index exists (even if table doesn't)
  const indexExists = db.prepare(`
    SELECT name, sql FROM sqlite_master 
    WHERE type='index' AND name=?
  `).get(indexName);
  
  if (indexExists) {
    console.log(`⚠️  Found orphaned index: ${indexName}`);
    console.log(`   SQL: ${indexExists.sql || 'N/A'}`);
    console.log(`   Dropping orphaned index...`);
    
    try {
      db.prepare(`DROP INDEX IF EXISTS ${indexName}`).run();
      console.log(`   ✅ Dropped index ${indexName}`);
    } catch (error) {
      console.error(`   ❌ Error dropping index: ${error.message}`);
      db.close();
      process.exit(1);
    }
  } else {
    console.log(`✅ Index ${indexName} does not exist`);
  }
  
  // Check for any other orphaned indexes related to ltb_st_module_parameter_items
  const allIndexes = db.prepare(`
    SELECT name, sql FROM sqlite_master 
    WHERE type='index' AND (name LIKE '%ltb_st_module_parameter%' OR sql LIKE '%ltb_st_module_parameter%')
  `).all();
  
  if (allIndexes.length > 0) {
    console.log('');
    console.log('Found related indexes:');
    allIndexes.forEach(idx => {
      console.log(`  - ${idx.name}`);
      if (idx.sql) {
        console.log(`    SQL: ${idx.sql.substring(0, 100)}...`);
      }
    });
    
    console.log('');
    console.log('Dropping related indexes...');
    allIndexes.forEach(idx => {
      try {
        db.prepare(`DROP INDEX IF EXISTS ${idx.name}`).run();
        console.log(`   ✅ Dropped ${idx.name}`);
      } catch (error) {
        console.log(`   ⚠️  Could not drop ${idx.name}: ${error.message}`);
      }
    });
  }
  
  // Also check migration state
  console.log('');
  console.log('Checking migration state...');
  const migrations = db.prepare(`
    SELECT name, time FROM strapi_migrations 
    ORDER BY time DESC 
    LIMIT 10
  `).all();
  
  if (migrations.length > 0) {
    console.log('Recent migrations:');
    migrations.forEach(m => console.log(`  - ${m.name} (${new Date(m.time).toISOString()})`));
  } else {
    console.log('  No migrations found');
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

