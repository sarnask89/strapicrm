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
    
    // Get all indexes on the problematic table
    const tableIndexes = db.prepare(`
        SELECT name, sql FROM sqlite_master 
        WHERE type='index' AND tbl_name='ltb_st_module_parameter_items'
    `).all();
    
    console.log('\n=== Indexes on ltb_st_module_parameter_items ===');
    console.log(JSON.stringify(tableIndexes, null, 2));
    
    // Get all indexes with name containing unique_uid
    const uniqueUidIndexes = db.prepare(`
        SELECT name, sql, tbl_name FROM sqlite_master 
        WHERE type='index' AND name LIKE '%unique_uid%'
    `).all();
    
    console.log('\n=== All indexes with unique_uid in name ===');
    console.log(JSON.stringify(uniqueUidIndexes, null, 2));
    
    // Try to drop the index if it exists
    if (tableIndexes.some(idx => idx.name === 'unique_uid')) {
        console.log('\nDropping index unique_uid...');
        try {
            db.prepare('DROP INDEX IF EXISTS unique_uid').run();
            console.log('✅ Index dropped');
        } catch (error) {
            console.error('Error dropping index:', error.message);
        }
    }
    
    // Also try to drop any duplicate indexes
    const duplicateIndexes = tableIndexes.filter((idx, index, self) => 
        self.findIndex(i => i.name === idx.name) !== index
    );
    
    if (duplicateIndexes.length > 0) {
        console.log('\nFound duplicate indexes:', duplicateIndexes);
        for (const idx of duplicateIndexes) {
            try {
                db.prepare(`DROP INDEX IF EXISTS ${idx.name}`).run();
                console.log(`✅ Dropped duplicate index: ${idx.name}`);
            } catch (error) {
                console.error(`Error dropping ${idx.name}:`, error.message);
            }
        }
    }
    
    // Check if table exists and show its structure
    const tableInfo = db.prepare(`
        SELECT sql FROM sqlite_master 
        WHERE type='table' AND name='ltb_st_module_parameter_items'
    `).get();
    
    if (tableInfo) {
        console.log('\n=== Table structure ===');
        console.log(tableInfo.sql);
    }
    
    db.close();
    console.log('\n✅ Database check completed');
    process.exit(0);
} catch (error) {
    console.error('Error:', error.message);
    console.error(error.stack);
    process.exit(1);
}

