#!/usr/bin/env node

/**
 * Test and Debug Elasticsearch Plugin Configuration
 * Validates config/plugins.ts for Elasticsearch plugin configuration
 */

const fs = require('fs');
const path = require('path');

const CONFIG_FILE = path.join(__dirname, '..', 'config', 'plugins.ts');

console.log('🧪 Testing Elasticsearch Plugin Configuration\n');
console.log('='.repeat(60));
console.log(`📁 Config File: ${CONFIG_FILE}`);
console.log('='.repeat(60));
console.log('');

let errors = 0;
let warnings = 0;
let passed = 0;

// Test 1: File exists
console.log('Test 1: Config file exists');
if (fs.existsSync(CONFIG_FILE)) {
  console.log('  ✅ Config file exists\n');
  passed++;
} else {
  console.log('  ❌ Config file not found\n');
  errors++;
  process.exit(1);
}

// Test 2: Read file content
console.log('Test 2: Read file content');
let content;
try {
  content = fs.readFileSync(CONFIG_FILE, 'utf8');
  console.log('  ✅ File readable\n');
  passed++;
} catch (error) {
  console.log(`  ❌ Error reading file: ${error.message}\n`);
  errors++;
  process.exit(1);
}

// Test 3: Check for required imports
console.log('Test 3: Required imports');
const hasPathImport = content.includes("import path from 'path'") || content.includes("import path from \"path\"");
const hasExportDefault = content.includes('export default');
if (hasPathImport && hasExportDefault) {
  console.log('  ✅ Required imports present');
  console.log('     - path import: ✅');
  console.log('     - export default: ✅\n');
  passed++;
} else {
  if (!hasPathImport) {
    console.log('  ⚠️  Missing path import (needed for certificate path)');
    warnings++;
  }
  if (!hasExportDefault) {
    console.log('  ❌ Missing export default');
    errors++;
  }
  console.log('');
}

// Test 4: Check for Elasticsearch plugin configuration
console.log('Test 4: Elasticsearch plugin configuration');
const hasElasticsearchConfig = content.includes("'elasticsearch':") || content.includes('"elasticsearch":');
if (hasElasticsearchConfig) {
  console.log('  ✅ Elasticsearch plugin configuration found\n');
  passed++;
} else {
  console.log('  ❌ Elasticsearch plugin configuration not found\n');
  errors++;
}

// Test 5: Check for required fields
console.log('Test 5: Required configuration fields');
const requiredFields = {
  'enabled': content.includes("enabled: true"),
  'indexingCronSchedule': content.includes('indexingCronSchedule'),
  'searchConnector': content.includes('searchConnector'),
  'host': content.includes('host:') && content.includes('ELASTIC_HOST'),
  'indexAliasName': content.includes('indexAliasName'),
};

let allFieldsPresent = true;
for (const [field, present] of Object.entries(requiredFields)) {
  if (present) {
    console.log(`  ✅ ${field}: present`);
  } else {
    console.log(`  ❌ ${field}: missing`);
    allFieldsPresent = false;
    errors++;
  }
}
console.log('');

if (allFieldsPresent) {
  passed++;
} else {
  errors++;
}

// Test 6: Check for optional fields (should be present with defaults)
console.log('Test 6: Optional configuration fields');
const optionalFields = {
  'username': content.includes('username:') && content.includes('ELASTIC_USERNAME'),
  'password': content.includes('password:') && content.includes('ELASTIC_PASSWORD'),
  'certificate': content.includes('certificate:'),
  'allowIndexingMetadataFields': content.includes('allowIndexingMetadataFields'),
};

for (const [field, present] of Object.entries(optionalFields)) {
  if (present) {
    console.log(`  ✅ ${field}: present`);
  } else {
    console.log(`  ⚠️  ${field}: not found (optional but recommended)`);
    warnings++;
  }
}
console.log('');

// Test 7: Check syntax balance (basic)
console.log('Test 7: Syntax balance');
const openBraces = (content.match(/{/g) || []).length;
const closeBraces = (content.match(/}/g) || []).length;
const openParens = (content.match(/\(/g) || []).length;
const closeParens = (content.match(/\)/g) || []).length;

if (openBraces === closeBraces) {
  console.log(`  ✅ Braces balanced: ${openBraces} open, ${closeBraces} close`);
  passed++;
} else {
  console.log(`  ❌ Braces unbalanced: ${openBraces} open, ${closeBraces} close`);
  errors++;
}

if (openParens === closeParens) {
  console.log(`  ✅ Parentheses balanced: ${openParens} open, ${closeParens} close\n`);
  passed++;
} else {
  console.log(`  ❌ Parentheses unbalanced: ${openParens} open, ${closeParens} close\n`);
  errors++;
}

// Test 8: Check for environment variable usage
console.log('Test 8: Environment variable usage');
const envVars = [
  'ELASTIC_HOST',
  'ELASTIC_CRON_SCHEDULE',
  'ELASTIC_ALIAS_NAME',
  'ELASTIC_USERNAME',
  'ELASTIC_PASSWORD',
  'ELASTIC_CERT_PATH',
];

let envVarsFound = 0;
for (const envVar of envVars) {
  if (content.includes(envVar)) {
    console.log(`  ✅ ${envVar}: used`);
    envVarsFound++;
  } else {
    console.log(`  ⚠️  ${envVar}: not found (may use hardcoded values)`);
  }
}
console.log('');

if (envVarsFound > 0) {
  passed++;
}

// Test 9: Check for default values
console.log('Test 9: Default values');
const hasDefaultHost = content.includes("'http://localhost:9200'") || content.includes('"http://localhost:9200"');
const hasDefaultAlias = content.includes("'strapi-crm'") || content.includes('"strapi-crm"');
const hasDefaultCron = content.includes("'00 23 * * *'") || content.includes('"00 23 * * *"');

if (hasDefaultHost && hasDefaultAlias && hasDefaultCron) {
  console.log('  ✅ Default values provided');
  console.log('     - Host: http://localhost:9200');
  console.log('     - Alias: strapi-crm');
  console.log('     - Cron: 00 23 * * *\n');
  passed++;
} else {
  console.log('  ⚠️  Some default values missing');
  if (!hasDefaultHost) console.log('     - Host default: missing');
  if (!hasDefaultAlias) console.log('     - Alias default: missing');
  if (!hasDefaultCron) console.log('     - Cron default: missing');
  console.log('');
  warnings++;
}

// Test 10: Check for conditional certificate path
console.log('Test 10: Certificate path handling');
const hasConditionalCert = content.includes('ELASTIC_CERT_PATH') && 
                           (content.includes('undefined') || content.includes('?'));
if (hasConditionalCert) {
  console.log('  ✅ Certificate path is conditional (only set if ELASTIC_CERT_PATH exists)\n');
  passed++;
} else {
  console.log('  ⚠️  Certificate path may not be conditional (could cause errors if not set)\n');
  warnings++;
}

// Summary
console.log('='.repeat(60));
console.log('📊 TEST SUMMARY');
console.log('='.repeat(60));
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Errors: ${errors}`);
console.log(`⚠️  Warnings: ${warnings}`);
console.log(`📈 Total Tests: ${passed + errors + warnings}`);
console.log('='.repeat(60));
console.log('');

if (errors > 0) {
  console.log('❌ Configuration has errors. Please fix before deployment.\n');
  process.exit(1);
} else if (warnings > 0) {
  console.log('⚠️  Configuration has warnings but is functional.\n');
  process.exit(0);
} else {
  console.log('✅ All tests passed! Configuration is ready for deployment.\n');
  process.exit(0);
}








