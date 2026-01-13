#!/usr/bin/env node

/**
 * Fix migration issue by removing problematic migration records
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '.tmp', 'data.db');

console.log('🔧 Fixing migration issue...');
console.log('');

if (!require('fs').existsSync(DB_PATH)) {
  console.error(`❌ Database not found: ${DB_PATH}`);
  process.exit(1);
}

try {
  const db = new Database(DB_PATH);
  
  // Step 1: Drop the problematic index if it exists
  console.log('Step 1: Removing problematic index...');
  try {
    db.prepare('DROP INDEX IF EXISTS unique_uid').run();
    console.log('   ✅ Removed index unique_uid');
  } catch (error) {
    console.log(`   ⚠️  ${error.message}`);
  }
  
  // Step 2: Drop the table if it exists
  console.log('');
  console.log('Step 2: Removing problematic table...');
  try {
    db.prepare('DROP TABLE IF EXISTS ltb_st_module_parameter_items').run();
    console.log('   ✅ Removed table ltb_st_module_parameter_items');
  } catch (error) {
    console.log(`   ⚠️  ${error.message}`);
  }
  
  // Step 3: Check and remove problematic migration records
  console.log('');
  console.log('Step 3: Checking migration records...');
  try {
    // Check strapi_migrations_internal table
    const internalMigrations = db.prepare(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name='strapi_migrations_internal'
    `).get();
    
    if (internalMigrations) {
      const problematicMigrations = db.prepare(`
        SELECT name, time FROM strapi_migrations_internal 
        WHERE name LIKE '%ltb%' OR name LIKE '%module_parameter%'
      `).all();
      
      if (problematicMigrations.length > 0) {
        console.log(`   Found ${problematicMigrations.length} problematic migrations:`);
        problematicMigrations.forEach(m => {
          console.log(`     - ${m.name}`);
        });
        
        console.log('');
        console.log('   Removing problematic migration records...');
        problematicMigrations.forEach(m => {
          try {
            db.prepare('DELETE FROM strapi_migrations_internal WHERE name = ?').run(m.name);
            console.log(`     ✅ Removed: ${m.name}`);
          } catch (error) {
            console.log(`     ⚠️  Could not remove ${m.name}: ${error.message}`);
          }
        });
      } else {
        console.log('   ✅ No problematic migrations found');
      }
    } else {
      console.log('   ℹ️  strapi_migrations_internal table does not exist');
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
  console.log('Try starting Strapi again:');
  console.log('  npm run develop');
  console.log('');
  
} catch (error) {
  console.error('');
  console.error('❌ Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}









