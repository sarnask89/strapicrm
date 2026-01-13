#!/usr/bin/env node
const Database = require('better-sqlite3');
const db = Database('.tmp/data.db');

// Check content types
const row = db.prepare('SELECT value FROM strapi_core_store_settings WHERE key = ?').get('strapi_content_types_schema');
if (row) {
  const s = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
  const ct = Object.keys(s).filter(k => k.startsWith('api::'));
  console.log('Content types:', ct.length);
  ct.forEach(uid => console.log('  -', uid));
} else {
  console.log('No schema');
}

// Check permissions
const pub = db.prepare('SELECT id FROM up_roles WHERE type = ?').get('public');
if (pub) {
  const p = db.prepare('SELECT COUNT(*) as c FROM up_permissions_role_lnk WHERE role_id = ?').get(pub.id).c;
  console.log('Public permissions:', p);
} else {
  console.log('No public role');
}

db.close();












