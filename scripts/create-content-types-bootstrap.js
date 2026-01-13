#!/usr/bin/env node

/**
 * Bootstrap Script to Create Content Types Programmatically
 * This uses Strapi's internal bootstrap mechanism
 * 
 * Usage: This would need to be integrated into src/index.ts bootstrap function
 */

const fs = require('fs');
const path = require('path');

// Load schema files
const schemas = {};
const apiDir = path.join(__dirname, '../src/api');

function loadSchemas() {
  const contentTypes = ['customer', 'device', 'invoice', 'subscription', 'support-ticket', 'remote-command', 'mikrotik-device'];
  
  for (const ctName of contentTypes) {
    const schemaPath = path.join(apiDir, ctName, 'content-types', ctName, 'schema.json');
    if (fs.existsSync(schemaPath)) {
      schemas[ctName] = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
      console.log(`Loaded schema for: ${ctName}`);
    }
  }
}

loadSchemas();

// This would need to be added to src/index.ts bootstrap function
const bootstrapCode = `
// Add this to src/index.ts bootstrap function:

async function bootstrap({ strapi }) {
  const contentTypeService = strapi.plugin('content-type-builder').service('content-types');
  
  // Register each content type
  for (const [name, schema] of Object.entries(schemas)) {
    try {
      await contentTypeService.createContentType({
        contentType: schema
      });
      console.log(\`✅ Registered content type: \${name}\`);
    } catch (error) {
      console.error(\`❌ Failed to register \${name}:\`, error.message);
    }
  }
}
`;

console.log('\n=== Bootstrap Code ===');
console.log(bootstrapCode);
console.log('\n⚠️  WARNING: This approach is not officially supported by Strapi.');
console.log('Strapi content types should be created via Content-Type Builder in admin panel.');

