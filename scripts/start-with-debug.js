#!/usr/bin/env node

/**
 * Start Strapi with Node.js Inspector for Browser Debugging
 * 
 * Usage:
 *   node scripts/start-with-debug.js
 * 
 * Then:
 *   1. Open Chrome/Edge: chrome://inspect
 *   2. Click "Open dedicated DevTools for Node"
 *   3. Set breakpoints and debug
 */

const { spawn } = require('child_process');
const path = require('path');

const strapiPath = path.join(__dirname, '..');
const strapiBin = path.join(strapiPath, 'node_modules', '@strapi', 'strapi', 'bin', 'strapi.js');

console.log('🚀 Starting Strapi with Node.js Inspector...');
console.log('');
console.log('📝 Debugging Instructions:');
console.log('   1. Open Chrome/Edge: chrome://inspect');
console.log('   2. Click "Open dedicated DevTools for Node"');
console.log('   3. Set breakpoints in your code');
console.log('   4. Use debugger; statements in code');
console.log('');
console.log('🔗 Alternative: Use VS Code debugger');
console.log('   - Press F5 or Run → Start Debugging');
console.log('   - Select "Node.js: Attach" configuration');
console.log('');

// Start Strapi with inspector
const strapi = spawn('node', [
  '--inspect',
  '--max-old-space-size=3072',
  strapiBin,
  'develop'
], {
  cwd: strapiPath,
  stdio: 'inherit',
  shell: true
});

strapi.on('error', (error) => {
  console.error('❌ Failed to start Strapi:', error);
  process.exit(1);
});

strapi.on('exit', (code) => {
  console.log(`\nStrapi exited with code ${code}`);
  process.exit(code);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\nStopping Strapi...');
  strapi.kill('SIGINT');
  process.exit(0);
});

