#!/usr/bin/env node
/**
 * Diagnostic script to test DHCP lease functionality
 * Tests various endpoints and provides detailed diagnostics
 */

const http = require('http');
const { URL } = require('url');

const baseUrl = process.argv[2] || process.env.STRAPI_URL || 'http://localhost:1337';
const apiToken = process.env.STRAPI_API_TOKEN || '';

console.log('🔍 Diagnostyka funkcji DHCP Lease');
console.log('='.repeat(60));
console.log(`🌐 URL: ${baseUrl}\n`);

function makeRequest(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    };

    if (apiToken) {
      options.headers['Authorization'] = `Bearer ${apiToken}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data: null, raw: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

async function testEndpoint(name, path, method = 'GET') {
  try {
    console.log(`\n📡 Test: ${name}`);
    console.log(`   Path: ${path}`);
    const result = await makeRequest(path, method);
    console.log(`   Status: ${result.status}`);
    
    if (result.status === 200 || result.status === 201) {
      console.log(`   ✅ SUKCES`);
      if (result.data && result.data.data) {
        const data = result.data.data;
        if (Array.isArray(data)) {
          console.log(`   📊 Znaleziono ${data.length} rekordów`);
          if (data.length > 0) {
            console.log(`   📋 Przykład:`, JSON.stringify(data[0], null, 2).substring(0, 200));
          }
        } else if (data.success !== undefined) {
          console.log(`   📊 Success: ${data.success}`);
          if (data.error) {
            console.log(`   ⚠️  Error: ${data.error}`);
          }
        }
      }
    } else if (result.status === 404) {
      console.log(`   ❌ NOT FOUND - Endpoint nie istnieje lub route nie jest zarejestrowany`);
    } else {
      console.log(`   ⚠️  Status: ${result.status}`);
      if (result.data) {
        console.log(`   📄 Odpowiedź:`, JSON.stringify(result.data, null, 2).substring(0, 300));
      }
    }
    return result;
  } catch (error) {
    console.log(`   ❌ Błąd: ${error.message}`);
    return null;
  }
}

async function runDiagnostics() {
  console.log('🚀 Rozpoczynam diagnostykę...\n');

  // 1. Health check
  await testEndpoint('Health Check', '/_health');

  // 2. Check if content type exists
  await testEndpoint('MikroTik Devices List', '/api/mikrotik-devices?pagination[limit]=10');

  // 3. Try different device IDs
  for (let id of [1, 2, 3]) {
    await testEndpoint(`Device ${id} - DHCP Leases`, `/api/mikrotik-devices/${id}/dhcp-leases`);
    await testEndpoint(`Device ${id} - DHCP Lease Print`, `/api/mikrotik-devices/${id}/dhcp-lease-print`);
  }

  // 4. Check if routes are registered (try to get route info)
  console.log('\n📋 PODSUMOWANIE:');
  console.log('='.repeat(60));
  console.log('Jeśli wszystkie endpointy zwracają 404:');
  console.log('  1. Sprawdź czy plik routes/custom-mikrotik-device.js istnieje na VM');
  console.log('  2. Sprawdź czy content type mikrotik-device istnieje w Strapi');
  console.log('  3. Sprawdź czy Strapi został zrestartowany po dodaniu routes');
  console.log('  4. Sprawdź logi Strapi na VM: pm2 logs strapi-isp');
  console.log('');
  console.log('Jeśli content type zwraca 404:');
  console.log('  1. Content type może nie być utworzony na VM');
  console.log('  2. Sprawdź w panelu admin Strapi czy mikrotik-device istnieje');
  console.log('');
  console.log('Jeśli device zwraca 404:');
  console.log('  1. Urządzenie o podanym ID nie istnieje');
  console.log('  2. Dodaj urządzenie przez panel admin lub API');
  console.log('');
}

runDiagnostics().catch(error => {
  console.error('❌ Krytyczny błąd:', error.message);
  process.exit(1);
});

