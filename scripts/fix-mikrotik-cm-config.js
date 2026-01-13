const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const dbPath = path.join(process.cwd(), '.tmp', 'data.db');
const schemaPath = path.join(process.cwd(), 'src', 'api', 'mikrotik-device', 'content-types', 'mikrotik-device', 'schema.json');
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
const uid = 'api::mikrotik-device.mikrotik-device';
const db = new Database(dbPath);
const attributes = schema.attributes || {};
const attributeNames = Object.keys(attributes).filter(name => attributes[name].type !== 'relation' && attributes[name].type !== 'component');
const cmConfig = {
  uid: uid,
  settings: {
    bulkable: true,
    filterable: true,
    searchable: true,
    pageSize: 10,
    mainField: attributeNames[0] || 'id',
    defaultSortBy: 'deviceName',
    defaultSortOrder: 'ASC'
  },
  layouts: {
    list: attributeNames.slice(0, 10).map(name => ({ name: name, size: 6 })),
    edit: attributeNames.map(name => ({ name: name, size: 6 })),
    editRelations: []
  },
  metadatas: {}
};
attributeNames.forEach(name => {
  const attr = attributes[name];
  cmConfig.metadatas[name] = {
    edit: { label: name, description: '', placeholder: '', visible: true, editable: true },
    list: { label: name, searchable: attr.type === 'string' || attr.type === 'text', sortable: true }
  };
});
const key = 'plugin_content_manager_configuration_content_types::' + uid;
db.prepare('INSERT OR REPLACE INTO strapi_core_store_settings (key, value, type, environment, tag) VALUES (?, ?, ?, ?, ?)').run(key, JSON.stringify(cmConfig), 'object', null, null);
console.log('✅ Content Manager configuration created');
db.close();
