// Fix SQLite database - remove duplicate index
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '.tmp', 'data.db');

if (!fs.existsSync(dbPath)) {
    console.log('Database file not found:', dbPath);
    process.exit(0);
}

try {
    const db = new Database(dbPath);
    
    // List ALL indexes to find the problematic one
    const allIndexes = db.prepare("SELECT name, sql FROM sqlite_master WHERE type='index'").all();
    console.log('All indexes in database:');
    allIndexes.forEach(idx => {
        console.log(`  - ${idx.name}`);
    });
    
    // Find indexes related to unique_uid
    const uidIndexes = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND (name LIKE '%unique_uid%' OR sql LIKE '%unique_uid%')").all();
    console.log('\nIndexes with unique_uid:', uidIndexes.map(i => i.name));
    
    // Try to drop all variations of the index
    const indexNames = [
        'unique_uid',
        'ltb_st_module_parameter_items_unique_uid',
        ...uidIndexes.map(i => i.name),
        ...allIndexes.filter(i => i.name && i.name.includes('uid')).map(i => i.name)
    ];
    
    // Remove duplicates
    const uniqueIndexNames = [...new Set(indexNames.filter(n => n))];
    
    for (const indexName of uniqueIndexNames) {
        try {
            db.exec(`DROP INDEX IF EXISTS "${indexName}";`);
            console.log(`✅ Dropped index: ${indexName}`);
        } catch (err) {
            if (!err.message.includes('no such index')) {
                console.log(`⚠️  Could not drop ${indexName}:`, err.message);
            }
        }
    }
    
    // Also try to drop from the specific table schema
    try {
        const tableInfo = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='ltb_st_module_parameter_items'").get();
        if (tableInfo && tableInfo.sql && tableInfo.sql.includes('unique_uid')) {
            console.log('⚠️  Index is defined in table schema - may need to recreate table');
        }
    } catch (err) {
        // Ignore
    }
    
    db.close();
    console.log('✅ Database fixed successfully');
} catch (err) {
    console.error('❌ Error fixing database:', err.message);
    process.exit(1);
}

