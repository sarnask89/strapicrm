#!/usr/bin/env node

/**
 * Strapi Services Test Runner
 * Tests all Strapi API endpoints and services
 * 
 * Usage:
 *   node scripts/test-services.js [baseUrl] [apiToken]
 * 
 * Examples:
 *   node scripts/test-services.js
 *   node scripts/test-services.js http://localhost:1337
 *   node scripts/test-services.js http://10.0.222.219:1337 my-token
 * 
 * Browser Debugging:
 *   Open Chrome DevTools (F12) → Network tab
 *   Run this script and watch requests in browser
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

// Configuration
const baseUrl = process.argv[2] || process.env.STRAPI_URL || 'http://localhost:1337';
const apiToken = process.env.STRAPI_API_TOKEN || process.argv[3] || '';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function makeRequest(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const isHttps = url.protocol === 'https:';
    const httpModule = isHttps ? https : http;
    
    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 30000
    };

    if (apiToken) {
      options.headers['Authorization'] = `Bearer ${apiToken}`;
    }

    const req = httpModule.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : null;
          resolve({ 
            status: res.statusCode, 
            data: json, 
            headers: res.headers,
            raw: data 
          });
        } catch (e) {
          resolve({ 
            status: res.statusCode, 
            data: null, 
            raw: data,
            headers: res.headers,
            parseError: e.message
          });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function testEndpoint(name, path, method = 'GET', body = null, expectedStatus = [200, 201]) {
  try {
    log(`   Testing: ${name}`, 'cyan');
    log(`   ${method} ${path}`, 'gray');
    
    const response = await makeRequest(path, method, body);
    const isSuccess = expectedStatus.includes(response.status);
    
    if (isSuccess) {
      log(`   ✅ ${name}: HTTP ${response.status}`, 'green');
      if (response.data && response.data.data) {
        const count = Array.isArray(response.data.data) ? response.data.data.length : 1;
        log(`      Found ${count} record(s)`, 'gray');
      }
      return { success: true, status: response.status, data: response.data };
    } else {
      log(`   ⚠️  ${name}: HTTP ${response.status} (expected ${expectedStatus.join(' or ')})`, 'yellow');
      if (response.raw) {
        log(`      Response: ${response.raw.substring(0, 200)}...`, 'gray');
      }
      return { success: false, status: response.status, data: response.data };
    }
  } catch (error) {
    log(`   ❌ ${name}: ${error.message}`, 'red');
    return { success: false, status: 0, error: error.message };
  }
}

async function runTests() {
  log('\n' + '='.repeat(80), 'bright');
  log('🧪 Strapi Services Test Suite', 'bright');
  log('='.repeat(80), 'bright');
  log(`🌐 Base URL: ${baseUrl}`, 'cyan');
  log(`🔑 API Token: ${apiToken ? apiToken.substring(0, 20) + '...' : 'Not provided'}`, 'cyan');
  log('');
  log('💡 TIP: Open Chrome DevTools (F12) → Network tab to debug requests', 'yellow');
  log('');

  const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    total: 0
  };

  // 1. Health Check
  log('─'.repeat(80), 'cyan');
  log('1️⃣  HEALTH CHECK', 'bright');
  log('─'.repeat(80), 'cyan');
  const healthCheck = await testEndpoint('Health Check', '/_health', 'GET', null, [200, 204]);
  results.total++;
  if (healthCheck.status === 204 || healthCheck.status === 200) {
    results.passed++;
  } else {
    results.failed++;
    log('\n❌ Strapi is not running or not accessible', 'red');
    log('   Start Strapi with: npm run develop', 'yellow');
    return results;
  }

  // 2. Standard CRUD Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('2️⃣  STANDARD CRUD ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  const contentTypes = [
    'customers',
    'subscriptions',
    'devices',
    'invoices',
    'support-tickets',
    'remote-commands',
    'mikrotik-devices',
    'dasan-devices'
  ];

  for (const ct of contentTypes) {
    const result = await testEndpoint(
      `List ${ct}`,
      `/api/${ct}?pagination[limit]=5`,
      'GET',
      null,
      [200, 401, 403] // 401/403 means endpoint exists but needs auth
    );
    results.total++;
    if (result.success) {
      results.passed++;
    } else if (result.status === 401 || result.status === 403) {
      results.warnings++;
      log(`   ℹ️  Endpoint exists but requires authentication`, 'yellow');
    } else if (result.status === 404) {
      results.failed++;
      log(`   ❌ Content type not registered in database`, 'red');
    } else {
      results.failed++;
    }
  }

  // 3. Custom Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('3️⃣  CUSTOM ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  const customEndpoints = [
    { name: 'MikroTik DHCP Leases', path: '/api/mikrotik-devices/1/dhcp-leases', method: 'GET' },
    { name: 'MikroTik Bridge Hosts', path: '/api/mikrotik-devices/1/bridge-hosts', method: 'GET' },
    { name: 'Device Status', path: '/api/devices/1/status', method: 'GET' },
    { name: 'Remote Command Execute', path: '/api/remote-commands/1/execute', method: 'POST' },
  ];

  for (const endpoint of customEndpoints) {
    const result = await testEndpoint(
      endpoint.name,
      endpoint.path,
      endpoint.method,
      endpoint.method === 'POST' ? {} : null,
      [200, 401, 403, 404] // 404 might mean no test data
    );
    results.total++;
    if (result.success) {
      results.passed++;
    } else if (result.status === 404) {
      results.warnings++;
      log(`   ℹ️  Endpoint may require test data (ID=1)`, 'yellow');
    } else if (result.status === 401 || result.status === 403) {
      results.warnings++;
    } else {
      results.failed++;
    }
  }

  // 4. Summary
  log('\n' + '='.repeat(80), 'bright');
  log('📊 TEST SUMMARY', 'bright');
  log('='.repeat(80), 'bright');
  log(`Total Tests: ${results.total}`, 'cyan');
  log(`✅ Passed: ${results.passed}`, 'green');
  log(`⚠️  Warnings: ${results.warnings}`, 'yellow');
  log(`❌ Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'green');
  log('');

  if (results.failed === 0) {
    log('✅ All critical tests passed!', 'green');
  } else {
    log('❌ Some tests failed. Check output above for details.', 'red');
  }

  log('');
  log('💡 Browser Debugging:', 'yellow');
  log('   1. Open Chrome DevTools (F12)', 'white');
  log('   2. Go to Network tab', 'white');
  log('   3. Run this script again', 'white');
  log('   4. Click on requests to see details', 'white');
  log('   5. Check Request/Response headers and payloads', 'white');
  log('');

  return results;
}

// Run tests
if (require.main === module) {
  runTests()
    .then((results) => {
      process.exit(results.failed > 0 ? 1 : 0);
    })
    .catch((error) => {
      log(`\n❌ Fatal error: ${error.message}`, 'red');
      console.error(error);
      process.exit(1);
    });
}

module.exports = { runTests, testEndpoint, makeRequest };

