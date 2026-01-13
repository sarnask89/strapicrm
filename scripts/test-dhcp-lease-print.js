#!/usr/bin/env node
/**
 * Test script for /ip/dhcp-server/lease/print functionality
 * 
 * Usage:
 *   node test-dhcp-lease-print.js <device_id> [status] [server]
 * 
 * Examples:
 *   node test-dhcp-lease-print.js 1
 *   node test-dhcp-lease-print.js 1 bound
 *   node test-dhcp-lease-print.js 1 bound dhcp1
 * 
 * Environment variables:
 *   STRAPI_URL - Strapi base URL (default: http://localhost:1337)
 *   STRAPI_API_TOKEN - API token for authentication
 */

const http = require('http');
const { URL } = require('url');

const deviceId = process.argv[2];
const statusFilter = process.argv[3]; // bound, expired, disabled
const serverFilter = process.argv[4]; // DHCP server name

if (!deviceId) {
  console.error('❌ Błąd: Podaj ID urządzenia');
  console.error('');
  console.error('Użycie:');
  console.error('  node test-dhcp-lease-print.js <device_id> [status] [server]');
  console.error('');
  console.error('Przykłady:');
  console.error('  node test-dhcp-lease-print.js 1');
  console.error('  node test-dhcp-lease-print.js 1 bound');
  console.error('  node test-dhcp-lease-print.js 1 bound dhcp1');
  process.exit(1);
}

const baseUrl = process.env.STRAPI_URL || 'http://localhost:1337';
const apiToken = process.env.STRAPI_API_TOKEN || '';

// Build URL with query parameters
const url = new URL(`${baseUrl}/api/mikrotik-devices/${deviceId}/dhcp-lease-print`);
if (statusFilter) {
  url.searchParams.append('status', statusFilter);
}
if (serverFilter) {
  url.searchParams.append('server', serverFilter);
}

const options = {
  hostname: url.hostname,
  port: url.port || (url.protocol === 'https:' ? 443 : 80),
  path: url.pathname + url.search,
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

if (apiToken) {
  options.headers['Authorization'] = `Bearer ${apiToken}`;
}

console.log('🧪 Testowanie funkcji /ip/dhcp-server/lease/print');
console.log('');
console.log(`📱 Urządzenie ID: ${deviceId}`);
if (statusFilter) {
  console.log(`🔍 Filtr status: ${statusFilter}`);
}
if (serverFilter) {
  console.log(`🔍 Filtr serwer: ${serverFilter}`);
}
console.log(`🌐 URL: ${url.toString()}`);
console.log('');

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log(`📊 Status HTTP: ${res.statusCode}`);
    console.log('');

    try {
      const json = JSON.parse(data);
      
      if (res.statusCode >= 200 && res.statusCode < 300) {
        if (json.data && json.data.success) {
          console.log('✅ SUKCES!');
          console.log('');
          console.log(`📦 Urządzenie: ${json.data.device.deviceName || 'N/A'} (${json.data.device.ipAddress})`);
          if (json.data.device.platform) {
            console.log(`🖥️  Platforma: ${json.data.device.platform}`);
          }
          console.log(`🔧 Komenda: ${json.data.command}`);
          console.log(`📋 Filtry: status=${json.data.filters.status}, server=${json.data.filters.server}`);
          console.log('');
          
          if (json.data.statistics) {
            console.log('📊 Statystyki:');
            console.log(`   - Całkowita liczba: ${json.data.statistics.total}`);
            console.log(`   - Aktywne (bound): ${json.data.statistics.bound}`);
            console.log(`   - Wygasłe (expired): ${json.data.statistics.expired}`);
            console.log(`   - Wyłączone (disabled): ${json.data.statistics.disabled}`);
            console.log(`   - Zablokowane (blocked): ${json.data.statistics.blocked}`);
            console.log(`   - Aktywne (active): ${json.data.statistics.active}`);
            console.log('');
          }
          
          if (json.data.leases && json.data.leases.length > 0) {
            console.log(`📋 Znaleziono ${json.data.leases.length} dzierżaw DHCP:`);
            console.log('');
            
            // Show first 3 leases as examples
            const sampleLeases = json.data.leases.slice(0, 3);
            sampleLeases.forEach((lease, index) => {
              console.log(`   ${index + 1}. ${lease.address || 'N/A'} - ${lease.macAddress || 'N/A'}`);
              console.log(`      Host: ${lease.hostName || 'N/A'}`);
              console.log(`      Status: ${lease.status || 'N/A'}`);
              if (lease.expiresAfter) {
                console.log(`      Wygasa za: ${lease.expiresAfter}`);
              }
              console.log('');
            });
            
            if (json.data.leases.length > 3) {
              console.log(`   ... i ${json.data.leases.length - 3} więcej`);
              console.log('');
            }
          } else {
            console.log('⚠️  Brak dzierżaw DHCP');
            console.log('');
          }
          
          console.log(`🕐 Czas wykonania: ${json.data.timestamp}`);
        } else {
          console.log('❌ BŁĄD!');
          console.log('');
          if (json.data && json.data.error) {
            console.log(`   Błąd: ${json.data.error}`);
          }
          if (json.error) {
            console.log(`   Błąd: ${json.error.message || json.error}`);
          }
        }
      } else {
        console.log('❌ BŁĄD HTTP!');
        console.log('');
        console.log('Odpowiedź:');
        console.log(JSON.stringify(json, null, 2));
      }
    } catch (e) {
      console.log('❌ Błąd parsowania odpowiedzi JSON');
      console.log('');
      console.log('Surowe dane odpowiedzi:');
      console.log(data);
      console.log('');
      console.log('Błąd:', e.message);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Błąd żądania:');
  console.error(error.message);
  console.error('');
  console.error('Upewnij się, że:');
  console.error('  1. Strapi jest uruchomiony (npm run develop)');
  console.error('  2. URL jest poprawny');
  console.error('  3. Urządzenie o podanym ID istnieje');
});

req.setTimeout(30000, () => {
  console.error('❌ Timeout - żądanie trwało zbyt długo');
  req.destroy();
});

req.end();

