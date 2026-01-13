#!/usr/bin/env node

/**
 * Fix UKE dictionary duplicate and esbuild issues
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

console.log('🔧 Fixing UKE Dictionary Duplicate and esbuild Issues\n');

const dbPath = path.join(__dirname, '..', '.tmp', 'data.db');
const projectRoot = path.join(__dirname, '..');

// Step 1: Fix esbuild
console.log('1️⃣  Fixing esbuild dependency...');
try {
  process.chdir(projectRoot);
  console.log('   Installing esbuild...');
  execSync('npm install esbuild --save-dev', { stdio: 'inherit' });
  console.log('   ✅ esbuild installed\n');
} catch (error) {
  console.log('   ⚠️  esbuild install failed:', error.message);
}

// Step 2: Check and fix duplicate UKE entries in database
if (fs.existsSync(dbPath)) {
  console.log('2️⃣  Checking database for duplicate UKE entries...');
  try {
    const db = new Database(dbPath);
    
    // Find all content-type-builder entries
    const entries = db.prepare(`
      SELECT key, value 
      FROM strapi_core_store_settings 
      WHERE key LIKE '%plugin::content-type-builder%'
    `).all();
    
    console.log(`   Found ${entries.length} content-type-builder entries`);
    
    // Check for duplicate uke-dictionary-simc
    let duplicateFound = false;
    const ukeEntries = [];
    
    entries.forEach(entry => {
      try {
        const data = JSON.parse(entry.value);
        if (data && data.contentTypes) {
          data.contentTypes.forEach(ct => {
            if (ct.info && ct.info.pluralName === 'uke-dictionary-simc') {
              ukeEntries.push({ key: entry.key, ct: ct });
              duplicateFound = true;
            }
          });
        }
      } catch (e) {
        // Skip invalid JSON
      }
    });
    
    if (duplicateFound && ukeEntries.length > 1) {
      console.log(`   ❌ Found ${ukeEntries.length} duplicate entries for uke-dictionary-simc`);
      console.log('   Removing old entries...');
      
      // Delete all but the first entry
      for (let i = 1; i < ukeEntries.length; i++) {
        const result = db.prepare('DELETE FROM strapi_core_store_settings WHERE key = ?').run(ukeEntries[i].key);
        console.log(`   ✅ Deleted duplicate entry: ${ukeEntries[i].key.substring(0, 60)}...`);
      }
      
      console.log('   ✅ Duplicates removed\n');
    } else {
      console.log('   ✅ No duplicates found\n');
    }
    
    db.close();
  } catch (error) {
    console.log('   ⚠️  Database check failed:', error.message);
  }
} else {
  console.log('2️⃣  Database not found, skipping duplicate check\n');
}

// Step 3: Clear cache
console.log('3️⃣  Clearing Strapi cache...');
try {
  const cacheDir = path.join(projectRoot, '.tmp', 'cache');
  const buildDir = path.join(projectRoot, '.tmp', 'build');
  
  if (fs.existsSync(cacheDir)) {
    fs.rmSync(cacheDir, { recursive: true, force: true });
    console.log('   ✅ Cache cleared');
  }
  
  if (fs.existsSync(buildDir)) {
    fs.rmSync(buildDir, { recursive: true, force: true });
    console.log('   ✅ Build cache cleared');
  }
  
  console.log('   ✅ Cache cleared\n');
} catch (error) {
  console.log('   ⚠️  Cache clear failed:', error.message);
}

console.log('✅ Fix complete!');
console.log('\nNext steps:');
console.log('   1. Restart Strapi: npm run develop');
console.log('   2. Run tests: npm run test');



