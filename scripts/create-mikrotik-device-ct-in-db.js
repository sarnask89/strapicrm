#!/usr/bin/env node

/**
 * Utworzenie content type mikrotik-device bezpośrednio w bazie danych Strapi
 * 
 * Ten skrypt dodaje content type do strapi_core_store_settings,
 * co jest wymagane aby Strapi rozpoznał content type i zarejestrował routes.
 * 
 * Użycie:
 *   node scripts/create-mikrotik-device-ct-in-db.js
 * 
 * Lub na VM:
 *   ssh sarnask8@10.0.222.219 "cd ~/strapi-crm && node scripts/create-mikrotik-device-ct-in-db.js"
 */

const fs = require('fs');
const path = require('path');

// Wczytaj konfigurację Strapi (opcjonalnie)
let dbConfig;
const strapiConfigPath = path.join(__dirname, '..', 'config', 'database.js');

try {
  if (fs.existsSync(strapiConfigPath)) {
    const configModule = require(strapiConfigPath);
    dbConfig = configModule({ env: process.env });
  } else {
    // Domyślna konfiguracja dla SQLite
    dbConfig = {
      connection: {
        client: 'better-sqlite3'
      }
    };
  }
} catch (error) {
  // Domyślna konfiguracja dla SQLite
  dbConfig = {
    connection: {
      client: 'better-sqlite3'
    }
  };
}

// Wczytaj schema
const schemaPath = path.join(__dirname, '..', 'src', 'api', 'mikrotik-device', 'content-types', 'mikrotik-device', 'schema.json');

if (!fs.existsSync(schemaPath)) {
  console.error(`❌ Schema nie istnieje: ${schemaPath}`);
  process.exit(1);
}

const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));

// Funkcja do dodania content type do SQLite
async function addContentTypeToSQLite() {
  const Database = require('better-sqlite3');
  
  // Sprawdź różne możliwe lokalizacje bazy danych
  const possibleDbPaths = [
    path.join(__dirname, '..', '.tmp', 'data.db'),
    path.join(__dirname, '..', 'data', 'data.db'),
    path.join(process.env.HOME || process.env.USERPROFILE || '', '.strapi', 'data.db'),
  ];
  
  let dbPath = null;
  for (const possiblePath of possibleDbPaths) {
    if (fs.existsSync(possiblePath)) {
      dbPath = possiblePath;
      break;
    }
  }
  
  if (!dbPath) {
    console.error(`❌ Baza danych nie znaleziona w żadnej z lokalizacji:`);
    possibleDbPaths.forEach(p => console.error(`   - ${p}`));
    console.log('\n💡 Uruchom Strapi raz, aby utworzyć bazę danych');
    console.log('💡 Lub podaj ścieżkę do bazy danych jako argument:');
    console.log('   node scripts/create-mikrotik-device-ct-in-db.js /path/to/data.db');
    
    // Sprawdź czy podano ścieżkę jako argument
    if (process.argv[2]) {
      dbPath = process.argv[2];
      if (!fs.existsSync(dbPath)) {
        console.error(`❌ Podana ścieżka nie istnieje: ${dbPath}`);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
  
  const db = new Database(dbPath);
  
  console.log('📥 Dodawanie content type do bazy danych...');
  console.log(`   Baza: ${dbPath}\n`);
  
  // Sprawdź czy tabela strapi_core_store_settings istnieje
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name='strapi_core_store_settings'
  `).get();
  
  if (!tableExists) {
    console.error('❌ Tabela strapi_core_store_settings nie istnieje');
    console.log('💡 Uruchom Strapi raz, aby utworzyć tabele');
    db.close();
    process.exit(1);
  }
  
  // Pobierz aktualny strapi_content_types_schema
  const getSchema = db.prepare(`
    SELECT value FROM strapi_core_store_settings 
    WHERE key = 'strapi_content_types_schema'
  `);
  
  const existingSchema = getSchema.get();
  let contentTypesSchema = {};
  
  if (existingSchema && existingSchema.value) {
    try {
      contentTypesSchema = JSON.parse(existingSchema.value);
    } catch (e) {
      console.warn('⚠️  Nie można sparsować istniejącego schema, tworzę nowy');
      contentTypesSchema = {};
    }
  }
  
  // Sprawdź czy content type już istnieje
  const uid = 'api::mikrotik-device.mikrotik-device';
  if (contentTypesSchema[uid]) {
    console.log(`⚠️  Content type ${uid} już istnieje w bazie`);
    console.log('💡 Jeśli nadal zwraca 404, zrestartuj Strapi');
    
    // Możemy zaktualizować schema
    console.log('🔄 Aktualizuję schema...');
  } else {
    console.log(`✅ Dodaję content type: ${uid}`);
  }
  
  // Dodaj/aktualizuj content type w schema
  contentTypesSchema[uid] = schema;
  
  // Zapisz zaktualizowany schema
  const insertOrUpdate = db.prepare(`
    INSERT OR REPLACE INTO strapi_core_store_settings (key, value, type, environment, tag)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  insertOrUpdate.run(
    'strapi_content_types_schema',
    JSON.stringify(contentTypesSchema),
    'object',
    null,
    null
  );
  
  console.log(`✅ Content type dodany do bazy danych`);
  console.log(`   UID: ${uid}`);
  console.log(`   Display Name: ${schema.info.displayName}`);
  console.log(`   Singular: ${schema.info.singularName}`);
  console.log(`   Plural: ${schema.info.pluralName}`);
  console.log(`   Collection: ${schema.collectionName}`);
  
  // Sprawdź czy tabela dla content type istnieje
  const collectionTable = schema.collectionName;
  const tableCheck = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name=?
  `).get(collectionTable);
  
  if (!tableCheck) {
    console.log(`\n⚠️  Tabela ${collectionTable} nie istnieje`);
    console.log('💡 Strapi utworzy tabelę automatycznie przy następnym starcie');
  } else {
    console.log(`✅ Tabela ${collectionTable} istnieje`);
  }
  
  db.close();
  
  console.log('\n✅ Content type został dodany do bazy danych!');
  console.log('\n📋 Następne kroki:');
  console.log('   1. Zrestartuj Strapi:');
  console.log('      pkill -f "strapi develop"');
  console.log('      npm run develop');
  console.log('   2. Sprawdź czy działa:');
  console.log('      curl http://localhost:1337/api/mikrotik-devices');
  console.log('   3. Jeśli nadal 404, sprawdź logi Strapi');
}

// Funkcja główna
async function main() {
  const client = dbConfig.connection.client;
  
  if (client === 'sqlite' || client === 'better-sqlite3') {
    await addContentTypeToSQLite();
  } else {
    console.error(`❌ Skrypt obsługuje tylko SQLite`);
    console.log(`💡 Dla ${client} użyj panelu admin lub Strapi CLI`);
    console.log('   Otwórz: http://10.0.222.219:1337/admin');
    console.log('   Przejdź do: Content-Type Builder');
    process.exit(1);
  }
}

main().catch(error => {
  console.error('❌ Błąd:', error);
  process.exit(1);
});

