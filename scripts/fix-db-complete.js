const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', '.tmp', 'data.db');

if (!fs.existsSync(dbPath)) {
    console.error('Database file not found:', dbPath);
    process.exit(1);
}

console.log('Opening database:', dbPath);

try {
    const db = new Database(dbPath);
    
    // First, check if the table exists
    const tableExists = db.prepare(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name='ltb_st_module_parameter_items'
    `).get();
    
    if (!tableExists) {
        console.log('Table ltb_st_module_parameter_items does not exist yet');
        db.close();
        process.exit(0);
    }
    
    // Get ALL indexes on this table
    const allIndexes = db.prepare(`
        SELECT name, sql FROM sqlite_master 
        WHERE type='index' AND tbl_name='ltb_st_module_parameter_items'
    `).all();
    
    console.log('\n=== All indexes on ltb_st_module_parameter_items ===');
    console.log(JSON.stringify(allIndexes, null, 2));
    
    // Try to manually create the index if it doesn't exist (to prevent duplicate creation)
    // But first, drop it if it exists with any variation
    const indexNames = allIndexes.map(idx => idx.name);
    console.log('\nIndex names found:', indexNames);
    
    // Drop all indexes that might conflict
    for (const idxName of indexNames) {
        if (idxName.includes('unique_uid') || idxName === 'unique_uid') {
            try {
                console.log(`Dropping index: ${idxName}`);
                db.prepare(`DROP INDEX IF EXISTS ${idxName}`).run();
                console.log(`✅ Dropped: ${idxName}`);
            } catch (error) {
                console.error(`Error dropping ${idxName}:`, error.message);
            }
        }
    }
    
    // Now check if index exists after dropping
    const remainingIndexes = db.prepare(`
        SELECT name FROM sqlite_master 
        WHERE type='index' AND tbl_name='ltb_st_module_parameter_items' AND name='unique_uid'
    `).all();
    
    if (remainingIndexes.length === 0) {
        console.log('\n✅ Index unique_uid successfully removed');
    } else {
        console.log('\n⚠️ Index still exists:', remainingIndexes);
    }
    
    // Also check migration state - try to find and clear problematic migration
    const migrations = db.prepare(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name LIKE '%migration%'
    `).all();
    
    console.log('\n=== Migration tables ===');
    console.log(JSON.stringify(migrations, null, 2));
    
    db.close();
    console.log('\n✅ Database fix completed');
    process.exit(0);
} catch (error) {
    console.error('Error:', error.message);
    console.error(error.stack);
    process.exit(1);
}

