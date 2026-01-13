#!/usr/bin/env node

/**
 * Inspect database indexes to find the problematic one
 */

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const DB_PATH = path.join(PROJECT_ROOT, '.tmp', 'data.db');

if (!fs.existsSync(DB_PATH)) {
    console.error('Database not found:', DB_PATH);
    process.exit(1);
}

const db = new Database(DB_PATH, { readonly: true });

try {
    console.log('Checking all indexes...\n');
    
    // Get all indexes
    const indexes = db.prepare(`
        SELECT name, tbl_name, sql 
        FROM sqlite_master 
        WHERE type='index' 
        ORDER BY name
    `).all();
    
    console.log(`Found ${indexes.length} indexes:\n`);
    indexes.forEach(idx => {
        console.log(`Index: ${idx.name}`);
        console.log(`  Table: ${idx.tbl_name}`);
        if (idx.sql) console.log(`  SQL: ${idx.sql}`);
        console.log('');
    });
    
    // Check for unique_uid specifically
    const uniqueUid = db.prepare(`
        SELECT name, tbl_name, sql 
        FROM sqlite_master 
        WHERE type='index' AND name='unique_uid'
    `).all();
    
    if (uniqueUid.length > 0) {
        console.log('\n✅ Found unique_uid index:');
        uniqueUid.forEach(idx => {
            console.log(`  Table: ${idx.tbl_name}`);
            console.log(`  SQL: ${idx.sql}`);
        });
    } else {
        console.log('\n⚠️  unique_uid index NOT found in sqlite_master');
    }
    
    // Check ltb_st_module_parameter_items table
    const tableCheck = db.prepare(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name='ltb_st_module_parameter_items'
    `).all();
    
    if (tableCheck.length > 0) {
        console.log('\n✅ Table ltb_st_module_parameter_items exists');
        
        // Get indexes on this table
        const tableIndexes = db.prepare(`
            SELECT name, sql 
            FROM sqlite_master 
            WHERE type='index' AND tbl_name='ltb_st_module_parameter_items'
        `).all();
        
        console.log(`  Indexes on this table: ${tableIndexes.length}`);
        tableIndexes.forEach(idx => {
            console.log(`    - ${idx.name}`);
        });
    } else {
        console.log('\n⚠️  Table ltb_st_module_parameter_items does NOT exist yet');
    }
    
} catch (error) {
    console.error('Error:', error.message);
}

db.close();

