#!/usr/bin/env node

/**
 * Check for duplicate UKE dictionary content types in database
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', '.tmp', 'data.db');

if (!fs.existsSync(dbPath)) {
  console.log('❌ Database not found at:', dbPath);
  process.exit(1);
}

console.log('🔍 Checking database for duplicate UKE dictionary entries...\n');

try {
  const db = new Database(dbPath, { readonly: true });

  // Check strapi_core_store_settings for content type definitions
  console.log('1. Checking strapi_core_store_settings for UKE content types:');
  const settings = db.prepare(`
    SELECT key, value 
    FROM strapi_core_store_settings 
    WHERE key LIKE '%plugin::content-type-builder%' 
    OR key LIKE '%model%uke%'
    OR key LIKE '%model%simc%'
    OR key LIKE '%model%terc%'
    OR key LIKE '%model%ulic%'
  `).all();
  
  console.log(`   Found ${settings.length} settings entries`);
  settings.forEach(s => {
    if (s.value && s.value.includes('uke-dictionary')) {
      console.log(`   - ${s.key.substring(0, 80)}...`);
    }
  });

  // Check for duplicate content type UIDs
  console.log('\n2. Checking for duplicate content type UIDs:');
  const contentTypes = db.prepare(`
    SELECT key, value 
    FROM strapi_core_store_settings 
    WHERE key LIKE '%plugin::content-type-builder%'
  `).all();

  const ukeTypes = {};
  contentTypes.forEach(ct => {
    try {
      const data = JSON.parse(ct.value);
      if (data && data.contentTypes) {
        data.contentTypes.forEach(type => {
          if (type.uid && type.uid.includes('uke')) {
            if (!ukeTypes[type.uid]) {
              ukeTypes[type.uid] = [];
            }
            ukeTypes[type.uid].push({
              key: ct.key,
              pluralName: type.info?.pluralName,
              singularName: type.info?.singularName
            });
          }
        });
      }
    } catch (e) {
      // Skip invalid JSON
    }
  });

  console.log(`   Found ${Object.keys(ukeTypes).length} UKE content type UIDs`);
  Object.keys(ukeTypes).forEach(uid => {
    if (ukeTypes[uid].length > 1) {
      console.log(`   ⚠️  DUPLICATE: ${uid} appears ${ukeTypes[uid].length} times`);
      ukeTypes[uid].forEach((entry, idx) => {
        console.log(`      ${idx + 1}. Key: ${entry.key.substring(0, 60)}...`);
        console.log(`         Plural: ${entry.pluralName}, Singular: ${entry.singularName}`);
      });
    } else {
      console.log(`   ✅ ${uid}: ${ukeTypes[uid][0].pluralName}`);
    }
  });

  // Check for duplicate plural names
  console.log('\n3. Checking for duplicate plural names:');
  const pluralNames = {};
  Object.values(ukeTypes).forEach(entries => {
    entries.forEach(entry => {
      if (entry.pluralName) {
        if (!pluralNames[entry.pluralName]) {
          pluralNames[entry.pluralName] = [];
        }
        pluralNames[entry.pluralName].push(entry);
      }
    });
  });

  let hasDuplicates = false;
  Object.keys(pluralNames).forEach(pluralName => {
    if (pluralNames[pluralName].length > 1) {
      hasDuplicates = true;
      console.log(`   ❌ DUPLICATE PLURAL NAME: "${pluralName}" appears ${pluralNames[pluralName].length} times`);
      pluralNames[pluralName].forEach((entry, idx) => {
        console.log(`      ${idx + 1}. ${entry.key.substring(0, 60)}...`);
      });
    }
  });

  if (!hasDuplicates) {
    console.log('   ✅ No duplicate plural names found');
  }

  // List all tables
  console.log('\n4. Checking database tables:');
  const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' 
    AND (name LIKE '%uke%' OR name LIKE '%simc%' OR name LIKE '%terc%' OR name LIKE '%ulic%')
    ORDER BY name
  `).all();
  
  console.log(`   Found ${tables.length} UKE-related tables:`);
  tables.forEach(t => console.log(`   - ${t.name}`));

  db.close();

  if (hasDuplicates) {
    console.log('\n❌ DUPLICATES FOUND - This is likely causing the error!');
    console.log('   Solution: Remove duplicate entries from strapi_core_store_settings');
    process.exit(1);
  } else {
    console.log('\n✅ No duplicates found in database');
    process.exit(0);
  }

} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}



