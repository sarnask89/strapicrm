#!/usr/bin/env node

/**
 * Fix duplicate index issue in SQLite database
 * Usage: node scripts/fix-db-index.js
 */

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const DB_PATH = path.join(PROJECT_ROOT, '.tmp', 'data.db');

console.log('Fixing duplicate index issue in database...');
console.log('Database:', DB_PATH);

if (!fs.existsSync(DB_PATH)) {
    console.error('Error: Database file not found:', DB_PATH);
    process.exit(1);
}

// Backup database first
const BACKUP_PATH = `${DB_PATH}.backup.${Date.now()}`;
console.log('Creating backup:', BACKUP_PATH);
fs.copyFileSync(DB_PATH, BACKUP_PATH);

try {
    const db = new Database(DB_PATH, { readonly: false });
    
    console.log('Checking for duplicate index...');
    
    // Get all indexes
    const indexes = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='unique_uid'").all();
    
    if (indexes.length > 0) {
        console.log('Found duplicate index: unique_uid');
        console.log('Dropping index...');
        
        db.prepare('DROP INDEX IF EXISTS unique_uid').run();
        console.log('✅ Index dropped successfully');
    } else {
        console.log('⚠️  Index unique_uid not found (may have been dropped already)');
    }
    
    // Check for other problematic indexes
    const allUniqueIndexes = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'unique_%'").all();
    if (allUniqueIndexes.length > 0) {
        console.log('\nOther unique indexes found:');
        allUniqueIndexes.forEach(idx => console.log(`  - ${idx.name}`));
    }
    
    db.close();
    console.log('\n✅ Database fix complete!');
    console.log('Backup saved at:', BACKUP_PATH);
} catch (error) {
    console.error('❌ Error fixing database:', error.message);
    console.error('Restoring from backup...');
    fs.copyFileSync(BACKUP_PATH, DB_PATH);
    console.error('Backup restored');
    process.exit(1);
}
