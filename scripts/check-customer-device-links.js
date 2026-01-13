/**
 * Check Customer-Device Relationships
 * 
 * This script checks if customers and devices are properly linked
 */

'use strict';

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), '.tmp', 'data.db');
const db = new Database(dbPath);

console.log('🔍 Checking Customer-Device Relationships\n');

// Get all tables
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
const tableNames = tables.map(t => t.name);

console.log('📋 Available tables:', tableNames.filter(t => t.includes('customer') || t.includes('device')).join(', '), '\n');

// Find link table
const linkTable = tableNames.find(t => 
  (t.includes('device') && t.includes('customer')) || 
  (t.includes('customer') && t.includes('device')) ||
  (t.includes('devices') && t.includes('customers'))
);

if (linkTable) {
  console.log(`✅ Found link table: ${linkTable}\n`);
  
  const links = db.prepare(`SELECT * FROM ${linkTable} LIMIT 10`).all();
  console.log(`📊 Sample links (${links.length}):`, JSON.stringify(links, null, 2));
} else {
  console.log('❌ No link table found. Checking for direct foreign key...\n');
  
  // Check if devices table has customer_id column
  const deviceColumns = db.prepare("PRAGMA table_info(devices)").all();
  const hasCustomerId = deviceColumns.some(c => c.name === 'customer_id');
  
  if (hasCustomerId) {
    console.log('✅ Devices table has customer_id column\n');
    const devicesWithCustomers = db.prepare(`
      SELECT d.id, d.document_id, d.hostname, d.customer_id, c.document_id as customer_doc_id, c.first_name, c.last_name
      FROM devices d
      LEFT JOIN customers c ON d.customer_id = c.id
      LIMIT 10
    `).all();
    console.log('📊 Devices with customers:', JSON.stringify(devicesWithCustomers, null, 2));
  } else {
    console.log('❌ Devices table does not have customer_id column\n');
    console.log('Available columns:', deviceColumns.map(c => c.name).join(', '));
  }
}

// Check customers
const customers = db.prepare("SELECT id, document_id, customer_id, first_name, last_name FROM customers LIMIT 5").all();
console.log('\n👥 Sample customers:', JSON.stringify(customers, null, 2));

// Check devices
const devices = db.prepare("SELECT id, document_id, hostname FROM devices LIMIT 5").all();
console.log('\n💻 Sample devices:', JSON.stringify(devices, null, 2));

db.close();









