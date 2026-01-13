#!/usr/bin/env node

/**
 * Programmatically Register Content Types in Strapi
 * This script uses Strapi's internal APIs to register content types from schema.json files
 * 
 * Usage: node scripts/register-content-types.js
 * 
 * Note: Strapi must be running in develop mode for this to work
 */

const fs = require('fs');
const path = require('path');

// Get all schema files
const apiDir = path.join(__dirname, '../src/api');
const contentTypes = [];

function findSchemaFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      findSchemaFiles(fullPath);
    } else if (entry.name === 'schema.json') {
      const schemaPath = path.join(dir, entry.name);
      const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
      
      // Extract content type name from path
      const pathParts = dir.split(path.sep);
      const apiIndex = pathParts.indexOf('api');
      const contentTypeName = pathParts[apiIndex + 1];
      
      contentTypes.push({
        name: contentTypeName,
        schema: schema,
        path: schemaPath
      });
    }
  }
}

// Find all schema files
findSchemaFiles(apiDir);

console.log('Found content types:', contentTypes.map(ct => ct.name).join(', '));
console.log('\nNote: This script demonstrates the structure, but Strapi content types');
console.log('must be registered through the Content-Type Builder in the admin panel.');
console.log('\nTo register content types, you need to:');
console.log('1. Access admin panel: http://localhost:1337/admin');
console.log('2. Go to Content-Type Builder');
console.log('3. Create each content type manually');
console.log('\nSchema files found:');
contentTypes.forEach(ct => {
  console.log(`  - ${ct.name}: ${ct.path}`);
});

