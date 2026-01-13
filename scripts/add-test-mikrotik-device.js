#!/usr/bin/env node
/**
 * Skrypt do dodania testowego urządzenia MikroTik do Strapi
 * Usage: node add-test-mikrotik-device.js
 */

const http = require('http');

const STRAPI_URL = process.env.STRAPI_URL || 'http://localhost:1337';
const API_TOKEN = process.env.STRAPI_API_TOKEN || '';

// Testowe urządzenie MikroTik
const testDevice = {
  data: {
    deviceName: 'Test Router x86',
    ipAddress: '192.168.1.1',
    username: 'admin',
    password: 'admin',
    apiPort: 8728,
    platform: 'x86',
    model: 'CHR (Cloud Hosted Router)',
    firmwareVersion: '7.x',
    location: 'Test Location',
    status: 'online',
    publishedAt: new Date().toISOString()
  }
};

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, STRAPI_URL);
    const options = {
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (API_TOKEN) {
      options.headers['Authorization'] = `Bearer ${API_TOKEN}`;
    }

    const req = http.request(url, options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function main() {
  console.log('🔧 Dodawanie testowego urządzenia MikroTik do Strapi...\n');
  console.log(`URL: ${STRAPI_URL}\n`);

  try {
    // Sprawdź czy Strapi działa
    console.log('📡 Sprawdzanie połączenia ze Strapi...');
    const healthCheck = await makeRequest('GET', '/_health');
    
    if (healthCheck.status !== 200) {
      console.log('❌ Strapi nie odpowiada poprawnie');
      console.log(`   Status: ${healthCheck.status}`);
      process.exit(1);
    }
    console.log('✅ Strapi działa\n');

    // Sprawdź czy urządzenie już istnieje
    console.log('🔍 Sprawdzanie istniejących urządzeń...');
    const existingDevices = await makeRequest('GET', '/api/mikrotik-devices?pagination[limit]=10');
    
    if (existingDevices.status === 200 && existingDevices.data.data && existingDevices.data.data.length > 0) {
      console.log(`✅ Znaleziono ${existingDevices.data.data.length} urządzeń:`);
      existingDevices.data.data.forEach((device, index) => {
        console.log(`   ${index + 1}. ID: ${device.id} - ${device.deviceName || 'N/A'} (${device.ipAddress || 'N/A'})`);
      });
      console.log('\n💡 Możesz użyć jednego z istniejących urządzeń do testowania.');
      console.log(`   Przykład: node scripts/test-dhcp-lease-print.js ${existingDevices.data.data[0].id}\n`);
      return;
    }

    // Dodaj nowe urządzenie
    console.log('➕ Dodawanie testowego urządzenia...');
    const result = await makeRequest('POST', '/api/mikrotik-devices', testDevice);

    if (result.status === 200 || result.status === 201) {
      const device = result.data.data;
      console.log('✅ Urządzenie zostało dodane pomyślnie!\n');
      console.log('📋 Szczegóły urządzenia:');
      console.log(`   ID: ${device.id}`);
      console.log(`   Nazwa: ${device.deviceName}`);
      console.log(`   IP: ${device.ipAddress}`);
      console.log(`   Platforma: ${device.platform || 'N/A'}`);
      console.log(`   Status: ${device.status || 'N/A'}\n`);
      console.log('🧪 Możesz teraz przetestować funkcjonalność:');
      console.log(`   node scripts/test-dhcp-lease-print.js ${device.id}\n`);
    } else {
      console.log('❌ Błąd podczas dodawania urządzenia');
      console.log(`   Status: ${result.status}`);
      console.log('   Odpowiedź:', JSON.stringify(result.data, null, 2));
      
      if (result.status === 401 || result.status === 403) {
        console.log('\n💡 Wskazówka: Może być wymagany token API.');
        console.log('   Ustaw zmienną środowiskową: export STRAPI_API_TOKEN="your-token"\n');
      }
    }
  } catch (error) {
    console.error('❌ Błąd:', error.message);
    console.error('\n💡 Upewnij się, że:');
    console.error('   1. Strapi jest uruchomiony (npm run develop)');
    console.error('   2. URL jest poprawny');
    console.error('   3. Masz uprawnienia do dodawania urządzeń\n');
    process.exit(1);
  }
}

main();

