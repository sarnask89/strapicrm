#!/usr/bin/env node

/**
 * Comprehensive API Endpoint Test Script
 * Tests all API endpoints on VM from localhost
 * 
 * Usage:
 *   node scripts/test-all-api-endpoints.js [baseUrl]
 * 
 * Examples:
 *   node scripts/test-all-api-endpoints.js
 *   node scripts/test-all-api-endpoints.js http://10.0.222.219:1337
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

// Configuration
const baseUrl = process.argv[2] || process.env.STRAPI_URL || 'http://10.0.222.219:1337';
const apiToken = process.env.STRAPI_API_TOKEN || 'a7ade570a2f1cb4d2d71ad4dde9383f79e5c4a35d5393cf65bf83b3e8068f706e6747582cfc5207492fdc78239777bb9609d7b788d4278df0cb4b97e39f46fce9accb6d1df63c2192c31710f9ab6d6bd52cf0a90bfc2bb958da8946e1d8c2ce0d0edc4df8710f133dd27667a7c5c17e656ea7ed62ff096534b206f21a4b526ad';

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
  const expected = Array.isArray(expectedStatus) ? expectedStatus : [expectedStatus];
  
  try {
    log(`\n📡 ${name}`, 'cyan');
    log(`   ${method} ${path}`, 'blue');
    
    const result = await makeRequest(path, method, body);
    
    const isSuccess = expected.includes(result.status) || (result.status >= 200 && result.status < 300);
    const statusIcon = isSuccess ? '✅' : (result.status === 404 ? '❌' : '⚠️');
    
    log(`   Status: ${result.status} ${statusIcon}`, 
      isSuccess ? 'green' : (result.status === 404 ? 'red' : 'yellow'));
    
    if (isSuccess) {
      if (result.data) {
        if (result.data.data) {
          const data = result.data.data;
          if (Array.isArray(data)) {
            log(`   📊 Found ${data.length} records`, 'green');
            if (data.length > 0 && data.length <= 3) {
              log(`   📋 Sample: ${JSON.stringify(data[0]).substring(0, 100)}...`);
            }
          } else if (typeof data === 'object') {
            if (data.id) {
              log(`   📋 ID: ${data.id}`, 'green');
            }
            if (data.success !== undefined) {
              log(`   Success: ${data.success}`, data.success ? 'green' : 'red');
            }
          }
        }
        if (result.data.error) {
          log(`   ⚠️  Error: ${result.data.error.message || result.data.error}`, 'yellow');
        }
      }
    } else if (result.status === 404) {
      log(`   ❌ NOT FOUND - Endpoint may not exist`, 'red');
    } else if (result.status === 401) {
      log(`   ⚠️  UNAUTHORIZED - Check API token`, 'yellow');
    } else if (result.status === 403) {
      log(`   ⚠️  FORBIDDEN - Check permissions`, 'yellow');
    } else {
      if (result.data && result.data.error) {
        log(`   Error: ${JSON.stringify(result.data.error).substring(0, 150)}`, 'yellow');
      } else if (result.raw) {
        log(`   Response: ${result.raw.substring(0, 200)}`, 'yellow');
      }
    }
    
    return { success: isSuccess, status: result.status, data: result.data };
  } catch (error) {
    log(`   ❌ Request failed: ${error.message}`, 'red');
    return { success: false, status: 0, error: error.message };
  }
}

async function runTests() {
  log('\n' + '='.repeat(80), 'bright');
  log('🧪 Comprehensive API Endpoint Test Suite - strapi-crm-cp', 'bright');
  log('='.repeat(80), 'bright');
  log(`🌐 Base URL: ${baseUrl}`, 'cyan');
  log(`🔑 API Token: ${apiToken.substring(0, 20)}...`, 'cyan');
  log('');

  const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    total: 0
  };

  // Test IDs (will be populated as we find entities)
  let customerId = null;
  let subscriptionId = null;
  let deviceId = null;
  let invoiceId = null;
  let mikrotikDeviceId = null;
  let remoteCommandId = null;

  // 1. Health Check
  log('\n' + '─'.repeat(80), 'cyan');
  log('1️⃣  HEALTH CHECK', 'bright');
  log('─'.repeat(80), 'cyan');
  const healthCheck = await testEndpoint('Health Check', '/_health', 'GET', null, [200, 204]);
  results.total++;
  if (healthCheck.status === 204 || healthCheck.status === 200) {
    results.passed++;
  } else {
    results.failed++;
    log('\n❌ Strapi is not running or not accessible', 'red');
    return results;
  }

  // 2. Standard CRUD Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('2️⃣  STANDARD CRUD ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  // Customers
  const customers = await testEndpoint('List Customers', '/api/customers?pagination[limit]=5', 'GET');
  results.total++;
  if (customers.success) {
    results.passed++;
    if (customers.data?.data?.length > 0) {
      customerId = customers.data.data[0].id;
      log(`   📌 Found customer ID: ${customerId}`, 'green');
    }
  } else {
    results.failed++;
  }

  // Subscriptions
  const subscriptions = await testEndpoint('List Subscriptions', '/api/subscriptions?pagination[limit]=5', 'GET');
  results.total++;
  if (subscriptions.success) {
    results.passed++;
    if (subscriptions.data?.data?.length > 0) {
      subscriptionId = subscriptions.data.data[0].id;
      log(`   📌 Found subscription ID: ${subscriptionId}`, 'green');
    }
  } else {
    results.failed++;
  }

  // Devices
  const devices = await testEndpoint('List Devices', '/api/devices?pagination[limit]=5', 'GET');
  results.total++;
  if (devices.success) {
    results.passed++;
    if (devices.data?.data?.length > 0) {
      deviceId = devices.data.data[0].id;
      log(`   📌 Found device ID: ${deviceId}`, 'green');
    }
  } else {
    results.failed++;
  }

  // Invoices
  const invoices = await testEndpoint('List Invoices', '/api/invoices?pagination[limit]=5', 'GET');
  results.total++;
  if (invoices.success) {
    results.passed++;
    if (invoices.data?.data?.length > 0) {
      invoiceId = invoices.data.data[0].id;
      log(`   📌 Found invoice ID: ${invoiceId}`, 'green');
    }
  } else {
    results.failed++;
  }

  // Support Tickets
  const tickets = await testEndpoint('List Support Tickets', '/api/support-tickets?pagination[limit]=5', 'GET');
  results.total++;
  if (tickets.success) {
    results.passed++;
  } else {
    results.failed++;
  }

  // Remote Commands
  const remoteCommands = await testEndpoint('List Remote Commands', '/api/remote-commands?pagination[limit]=5', 'GET');
  results.total++;
  if (remoteCommands.success) {
    results.passed++;
    if (remoteCommands.data?.data?.length > 0) {
      remoteCommandId = remoteCommands.data.data[0].id;
      log(`   📌 Found remote command ID: ${remoteCommandId}`, 'green');
    }
  } else {
    results.failed++;
  }

  // MikroTik Devices
  const mikrotikDevices = await testEndpoint('List MikroTik Devices', '/api/mikrotik-devices?pagination[limit]=5', 'GET');
  results.total++;
  if (mikrotikDevices.success) {
    results.passed++;
    if (mikrotikDevices.data?.data?.length > 0) {
      mikrotikDeviceId = mikrotikDevices.data.data[0].id;
      log(`   📌 Found MikroTik device ID: ${mikrotikDeviceId}`, 'green');
    }
  } else {
    results.failed++;
  }

  // 3. Custom Subscription Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('3️⃣  CUSTOM SUBSCRIPTION ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  if (subscriptionId) {
    const activate = await testEndpoint('Activate Subscription', `/api/subscriptions/${subscriptionId}/activate`, 'POST', {}, [200, 400]);
    results.total++;
    if (activate.success) results.passed++; else results.warnings++;

    const deactivate = await testEndpoint('Deactivate Subscription', `/api/subscriptions/${subscriptionId}/deactivate`, 'POST', {}, [200, 400]);
    results.total++;
    if (deactivate.success) results.passed++; else results.warnings++;

    const modify = await testEndpoint('Modify Subscription', `/api/subscriptions/${subscriptionId}/modify`, 'POST', { 
      plan: 'premium',
      bandwidth: '100Mbps'
    }, [200, 400]);
    results.total++;
    if (modify.success) results.passed++; else results.warnings++;
  } else {
    log('   ⚠️  Skipping subscription custom endpoints - no subscription ID', 'yellow');
    results.warnings += 3;
  }

  // 4. Custom Invoice Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('4️⃣  CUSTOM INVOICE ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  const generateInvoice = await testEndpoint('Generate Invoice', '/api/invoices/generate', 'POST', {
    customerId: customerId || 1,
    subscriptionId: subscriptionId || 1,
    amount: 100.00,
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  }, [200, 201, 400]);
  results.total++;
  if (generateInvoice.success) results.passed++; else results.warnings++;

  if (customerId) {
    const outstanding = await testEndpoint('Outstanding Balance', `/api/invoices/customer/${customerId}/outstanding`, 'GET');
    results.total++;
    if (outstanding.success) results.passed++; else results.warnings++;
  } else {
    log('   ⚠️  Skipping outstanding balance - no customer ID', 'yellow');
    results.warnings++;
  }

  if (invoiceId) {
    const processPayment = await testEndpoint('Process Payment', `/api/invoices/${invoiceId}/process-payment`, 'POST', {
      amount: 50.00,
      paymentMethod: 'credit_card'
    }, [200, 400]);
    results.total++;
    if (processPayment.success) results.passed++; else results.warnings++;
  } else {
    log('   ⚠️  Skipping process payment - no invoice ID', 'yellow');
    results.warnings++;
  }

  // 5. Custom Device Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('5️⃣  CUSTOM DEVICE ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  if (deviceId) {
    const deviceStatus = await testEndpoint('Device Status', `/api/devices/${deviceId}/status`, 'GET');
    results.total++;
    if (deviceStatus.success) results.passed++; else results.warnings++;

    const deviceBandwidth = await testEndpoint('Device Bandwidth', `/api/devices/${deviceId}/bandwidth`, 'GET');
    results.total++;
    if (deviceBandwidth.success) results.passed++; else results.warnings++;

    const deviceHealth = await testEndpoint('Device Health', `/api/devices/${deviceId}/health`, 'GET');
    results.total++;
    if (deviceHealth.success) results.passed++; else results.warnings++;
  } else {
    log('   ⚠️  Skipping device custom endpoints - no device ID', 'yellow');
    results.warnings += 3;
  }

  // 6. Custom MikroTik Device Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('6️⃣  CUSTOM MIKROTIK DEVICE ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  if (mikrotikDeviceId) {
    const bridgeHosts = await testEndpoint('Bridge Hosts', `/api/mikrotik-devices/${mikrotikDeviceId}/bridge-hosts`, 'GET');
    results.total++;
    if (bridgeHosts.success) results.passed++; else results.warnings++;

    const dhcpLeases = await testEndpoint('DHCP Leases', `/api/mikrotik-devices/${mikrotikDeviceId}/dhcp-leases`, 'GET');
    results.total++;
    if (dhcpLeases.success) results.passed++; else results.warnings++;

    const dhcpLeasePrint = await testEndpoint('DHCP Lease Print', `/api/mikrotik-devices/${mikrotikDeviceId}/dhcp-lease-print`, 'GET');
    results.total++;
    if (dhcpLeasePrint.success) results.passed++; else results.warnings++;

    const ping = await testEndpoint('Ping', `/api/mikrotik-devices/${mikrotikDeviceId}/ping`, 'POST', {
      target: '8.8.8.8',
      count: 3
    }, [200, 400]);
    results.total++;
    if (ping.success) results.passed++; else results.warnings++;

    const arpPing = await testEndpoint('ARP Ping', `/api/mikrotik-devices/${mikrotikDeviceId}/arp-ping`, 'POST', {
      target: '192.168.1.1',
      interface: 'bridge',
      count: 3
    }, [200, 400]);
    results.total++;
    if (arpPing.success) results.passed++; else results.warnings++;

    const radiusConfig = await testEndpoint('Generate Radius Config', `/api/mikrotik-devices/${mikrotikDeviceId}/generate-radius-config`, 'POST', {
      userData: { username: 'test', password: 'test123' },
      radiusConfig: { server: '192.168.1.100', secret: 'secret' },
      applyConfig: false
    }, [200, 400]);
    results.total++;
    if (radiusConfig.success) results.passed++; else results.warnings++;
  } else {
    log('   ⚠️  Skipping MikroTik device custom endpoints - no MikroTik device ID', 'yellow');
    results.warnings += 6;
  }

  // 7. Custom Remote Command Endpoints
  log('\n' + '─'.repeat(80), 'cyan');
  log('7️⃣  CUSTOM REMOTE COMMAND ENDPOINTS', 'bright');
  log('─'.repeat(80), 'cyan');

  if (remoteCommandId) {
    const execute = await testEndpoint('Execute Remote Command', `/api/remote-commands/${remoteCommandId}/execute`, 'POST', {}, [200, 400]);
    results.total++;
    if (execute.success) results.passed++; else results.warnings++;
  } else {
    log('   ⚠️  Skipping remote command execute - no remote command ID', 'yellow');
    results.warnings++;
  }

  // Summary
  log('\n' + '='.repeat(80), 'bright');
  log('📊 TEST SUMMARY', 'bright');
  log('='.repeat(80), 'bright');
  log(`Total Tests: ${results.total}`, 'cyan');
  log(`✅ Passed: ${results.passed}`, 'green');
  log(`❌ Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'reset');
  log(`⚠️  Warnings: ${results.warnings}`, results.warnings > 0 ? 'yellow' : 'reset');
  log('');

  const successRate = ((results.passed / results.total) * 100).toFixed(1);
  log(`Success Rate: ${successRate}%`, successRate >= 80 ? 'green' : successRate >= 50 ? 'yellow' : 'red');
  log('');

  if (results.failed === 0 && results.warnings === 0) {
    log('🎉 All tests passed!', 'green');
  } else if (results.failed === 0) {
    log('⚠️  Some tests had warnings (may be expected for endpoints requiring specific data)', 'yellow');
  } else {
    log('❌ Some tests failed - check the output above for details', 'red');
  }

  log('\n📋 Troubleshooting Tips:', 'cyan');
  log('─'.repeat(80), 'cyan');
  log('1. If endpoints return 404: Content types may not be imported', 'yellow');
  log('2. If endpoints return 401/403: Check API token permissions in Strapi admin', 'yellow');
  log('3. If custom endpoints fail: Check that routes are registered and Strapi was restarted', 'yellow');
  log('4. Warnings are expected for endpoints that require specific entity IDs or data', 'yellow');
  log('');

  return results;
}

// Run tests
runTests()
  .then(results => {
    process.exit(results.failed > 0 ? 1 : 0);
  })
  .catch(error => {
    log(`\n❌ Critical error: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  });

