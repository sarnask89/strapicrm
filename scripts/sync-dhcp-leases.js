#!/usr/bin/env node

/**
 * DHCP Lease Sync Script
 * 
 * Standalone script to sync DHCP leases from MikroTik devices
 * with the database and add unique identifiers to lease comments.
 * 
 * Usage:
 *   node scripts/sync-dhcp-leases.js --host 192.168.1.1 --user admin --password secret
 *   node scripts/sync-dhcp-leases.js --device-id 1 --strapi-url http://localhost:1337
 *   node scripts/sync-dhcp-leases.js --all --strapi-url http://localhost:1337
 * 
 * Options:
 *   --host         MikroTik device IP address
 *   --user         MikroTik username
 *   --password     MikroTik password
 *   --port         MikroTik API port (default: 8728)
 *   --device-id    MikroTik device ID from Strapi database
 *   --all          Sync all MikroTik devices
 *   --strapi-url   Strapi API URL (default: http://localhost:1337)
 *   --strapi-token Strapi API token (optional, for authenticated requests)
 *   --dry-run      Preview changes without applying them
 *   --verbose      Show detailed output
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;
const crypto = require('crypto');
const https = require('https');
const http = require('http');

// Parse command line arguments
const args = process.argv.slice(2);
const options = {
  host: null,
  user: null,
  password: null,
  port: 8728,
  deviceId: null,
  all: false,
  strapiUrl: 'http://localhost:1337',
  strapiToken: null,
  dryRun: false,
  verbose: false
};

for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case '--host':
      options.host = args[++i];
      break;
    case '--user':
      options.user = args[++i];
      break;
    case '--password':
      options.password = args[++i];
      break;
    case '--port':
      options.port = parseInt(args[++i], 10);
      break;
    case '--device-id':
      options.deviceId = parseInt(args[++i], 10);
      break;
    case '--all':
      options.all = true;
      break;
    case '--strapi-url':
      options.strapiUrl = args[++i];
      break;
    case '--strapi-token':
      options.strapiToken = args[++i];
      break;
    case '--dry-run':
      options.dryRun = true;
      break;
    case '--verbose':
      options.verbose = true;
      break;
    case '--help':
    case '-h':
      showHelp();
      process.exit(0);
  }
}

function showHelp() {
  console.log(`
DHCP Lease Sync Script
======================

Syncs DHCP leases from MikroTik devices with the database and adds unique identifiers.

Usage:
  node scripts/sync-dhcp-leases.js [options]

Options:
  --host <ip>         MikroTik device IP address
  --user <username>   MikroTik username
  --password <pass>   MikroTik password
  --port <port>       MikroTik API port (default: 8728)
  --device-id <id>    MikroTik device ID from Strapi database
  --all               Sync all MikroTik devices from database
  --strapi-url <url>  Strapi API URL (default: http://localhost:1337)
  --strapi-token <t>  Strapi API token for authentication
  --dry-run           Preview changes without applying them
  --verbose           Show detailed output
  --help, -h          Show this help message

Examples:
  # Direct connection to MikroTik
  node scripts/sync-dhcp-leases.js --host 192.168.1.1 --user admin --password secret

  # Use device from Strapi database
  node scripts/sync-dhcp-leases.js --device-id 1 --strapi-url http://localhost:1337

  # Sync all devices (dry run)
  node scripts/sync-dhcp-leases.js --all --strapi-url http://localhost:1337 --dry-run
`);
}

// HTTP request helper
function makeRequest(url, method = 'GET', data = null, token = null) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const isHttps = parsedUrl.protocol === 'https:';
    const httpModule = isHttps ? https : http;

    const requestOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (isHttps ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      requestOptions.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = httpModule.request(requestOptions, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Generate unique identifier
function generateUniqueId(macAddress, deviceId) {
  const hash = crypto.createHash('md5')
    .update(`${macAddress}-${deviceId}-${Date.now()}`)
    .digest('hex')
    .substring(0, 8)
    .toUpperCase();
  return `SNMS-${hash}-${deviceId}`;
}

// Extract SNMS ID from comment
function extractSnmsId(comment) {
  if (!comment) return null;
  const match = comment.match(/SNMS-[A-F0-9]{8}-\d+/);
  return match ? match[0] : null;
}

// Extract device ID from SNMS ID
function extractDeviceIdFromSnmsId(snmsId) {
  if (!snmsId) return null;
  const match = snmsId.match(/SNMS-[A-F0-9]{8}-(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

// Get DHCP leases from MikroTik
async function getDHCPLeases(connection) {
  const queryParams = [
    '=.proplist=.id,address,mac-address,client-id,host-name,server,status,comment,disabled'
  ];
  return await connection.write('/ip/dhcp-server/lease/print', queryParams);
}

// Update DHCP lease comment
async function updateLeaseComment(connection, leaseId, comment) {
  return await connection.write('/ip/dhcp-server/lease/set', [
    `=.id=${leaseId}`,
    `=comment=${comment}`
  ]);
}

// Main sync function
async function syncDHCPLeases(deviceConfig, devices, dryRun = false, verbose = false) {
  const connection = new RouterOSAPI({
    host: deviceConfig.host,
    user: deviceConfig.username,
    password: deviceConfig.password,
    port: deviceConfig.port || 8728,
    timeout: 30,
  });

  const result = {
    success: false,
    timestamp: new Date().toISOString(),
    statistics: {
      totalLeases: 0,
      matchedDevices: 0,
      newBindings: 0,
      updatedBindings: 0,
      skippedLeases: 0,
      errors: 0
    },
    bindings: [],
    errors: []
  };

  try {
    console.log(`\n🔌 Connecting to MikroTik at ${deviceConfig.host}:${deviceConfig.port}...`);
    await connection.connect();
    console.log('✅ Connected successfully');

    // Get DHCP leases
    console.log('\n📋 Fetching DHCP leases...');
    const leases = await getDHCPLeases(connection);
    result.statistics.totalLeases = leases.length;
    console.log(`   Found ${leases.length} DHCP leases`);

    // Create MAC address lookup map
    const devicesByMac = new Map();
    devices.forEach(device => {
      if (device.macAddress) {
        const normalizedMac = device.macAddress.toUpperCase().replace(/[:-]/g, ':');
        devicesByMac.set(normalizedMac, device);
      }
    });
    console.log(`   ${devicesByMac.size} devices with MAC addresses in database`);

    // Process each lease
    console.log('\n🔄 Processing leases...');
    for (const lease of leases) {
      const leaseId = lease['.id'];
      const macAddress = lease['mac-address']?.toUpperCase();
      const currentComment = lease.comment || '';
      const existingSnmsId = extractSnmsId(currentComment);

      if (!macAddress) {
        result.statistics.skippedLeases++;
        continue;
      }

      const normalizedMac = macAddress.replace(/[:-]/g, ':');
      const matchedDevice = devicesByMac.get(normalizedMac);

      if (matchedDevice) {
        result.statistics.matchedDevices++;

        // Check if already has correct SNMS ID
        if (existingSnmsId) {
          const existingDeviceId = extractDeviceIdFromSnmsId(existingSnmsId);
          if (existingDeviceId === matchedDevice.id) {
            if (verbose) {
              console.log(`   ⏭️  ${macAddress} -> Already bound (${existingSnmsId})`);
            }
            result.bindings.push({
              status: 'existing',
              macAddress,
              ipAddress: lease.address,
              deviceId: matchedDevice.id,
              snmsId: existingSnmsId
            });
            continue;
          }
        }

        // Generate new SNMS ID
        const newSnmsId = generateUniqueId(macAddress, matchedDevice.id);
        const cleanComment = currentComment.replace(/SNMS-[A-F0-9]{8}-\d+/g, '').trim();
        const newComment = cleanComment ? `${newSnmsId} | ${cleanComment}` : newSnmsId;

        const bindingInfo = {
          status: existingSnmsId ? 'updated' : 'new',
          macAddress,
          ipAddress: lease.address,
          hostName: lease['host-name'],
          deviceId: matchedDevice.id,
          deviceName: matchedDevice.name,
          snmsId: newSnmsId,
          previousComment: currentComment,
          newComment
        };

        if (!dryRun) {
          try {
            await updateLeaseComment(connection, leaseId, newComment);
            
            if (existingSnmsId) {
              result.statistics.updatedBindings++;
              console.log(`   🔄 ${macAddress} -> Updated: ${newSnmsId} (Device: ${matchedDevice.name})`);
            } else {
              result.statistics.newBindings++;
              console.log(`   ✅ ${macAddress} -> New: ${newSnmsId} (Device: ${matchedDevice.name})`);
            }
          } catch (error) {
            result.statistics.errors++;
            result.errors.push({
              macAddress,
              error: error.message
            });
            console.log(`   ❌ ${macAddress} -> Error: ${error.message}`);
          }
        } else {
          if (existingSnmsId) {
            result.statistics.updatedBindings++;
            console.log(`   🔄 [DRY-RUN] ${macAddress} -> Would update: ${newSnmsId}`);
          } else {
            result.statistics.newBindings++;
            console.log(`   ✅ [DRY-RUN] ${macAddress} -> Would create: ${newSnmsId}`);
          }
        }

        result.bindings.push(bindingInfo);
      } else {
        result.statistics.skippedLeases++;
        if (verbose) {
          console.log(`   ⚠️  ${macAddress} -> No matching device in database`);
        }
      }
    }

    await connection.close();
    result.success = true;
    return result;
  } catch (error) {
    try {
      await connection.close();
    } catch (e) {
      // Ignore
    }
    
    result.success = false;
    result.error = error.message;
    console.log(`\n❌ Error: ${error.message}`);
    return result;
  }
}

// Fetch devices from Strapi
async function fetchDevicesFromStrapi(strapiUrl, token) {
  console.log('\n📦 Fetching devices from Strapi...');
  
  const url = `${strapiUrl}/api/devices?pagination[pageSize]=1000&fields[0]=id&fields[1]=name&fields[2]=macAddress&fields[3]=ipAddress&fields[4]=hostname`;
  const response = await makeRequest(url, 'GET', null, token);
  
  if (response.status !== 200) {
    throw new Error(`Failed to fetch devices: ${response.status}`);
  }
  
  const devices = response.data.data.map(d => ({
    id: d.id,
    ...d.attributes
  }));
  
  console.log(`   Found ${devices.length} devices`);
  return devices;
}

// Fetch MikroTik device from Strapi
async function fetchMikrotikDevice(strapiUrl, deviceId, token) {
  console.log(`\n📦 Fetching MikroTik device ${deviceId} from Strapi...`);
  
  const url = `${strapiUrl}/api/mikrotik-devices/${deviceId}`;
  const response = await makeRequest(url, 'GET', null, token);
  
  if (response.status !== 200) {
    throw new Error(`Failed to fetch MikroTik device: ${response.status}`);
  }
  
  const device = response.data.data;
  return {
    id: device.id,
    ...device.attributes
  };
}

// Fetch all MikroTik devices from Strapi
async function fetchAllMikrotikDevices(strapiUrl, token) {
  console.log('\n📦 Fetching all MikroTik devices from Strapi...');
  
  const url = `${strapiUrl}/api/mikrotik-devices?pagination[pageSize]=100`;
  const response = await makeRequest(url, 'GET', null, token);
  
  if (response.status !== 200) {
    throw new Error(`Failed to fetch MikroTik devices: ${response.status}`);
  }
  
  const devices = response.data.data.map(d => ({
    id: d.id,
    ...d.attributes
  }));
  
  console.log(`   Found ${devices.length} MikroTik devices`);
  return devices;
}

// Main execution
async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('           DHCP Lease Sync Script - SNMS CRM');
  console.log('═══════════════════════════════════════════════════════════════');
  
  if (options.dryRun) {
    console.log('\n⚠️  DRY RUN MODE - No changes will be made');
  }

  try {
    let devices = [];
    let mikrotikDevices = [];

    // Determine mode of operation
    if (options.host && options.user && options.password) {
      // Direct connection mode
      console.log('\n📡 Mode: Direct MikroTik connection');
      
      // Fetch devices from Strapi
      devices = await fetchDevicesFromStrapi(options.strapiUrl, options.strapiToken);
      
      mikrotikDevices = [{
        id: 0,
        deviceName: options.host,
        ipAddress: options.host,
        username: options.user,
        password: options.password,
        apiPort: options.port
      }];
    } else if (options.deviceId) {
      // Single device from Strapi
      console.log('\n📡 Mode: Single MikroTik device from database');
      
      devices = await fetchDevicesFromStrapi(options.strapiUrl, options.strapiToken);
      const mtDevice = await fetchMikrotikDevice(options.strapiUrl, options.deviceId, options.strapiToken);
      mikrotikDevices = [mtDevice];
    } else if (options.all) {
      // All devices from Strapi
      console.log('\n📡 Mode: All MikroTik devices from database');
      
      devices = await fetchDevicesFromStrapi(options.strapiUrl, options.strapiToken);
      mikrotikDevices = await fetchAllMikrotikDevices(options.strapiUrl, options.strapiToken);
    } else {
      console.log('\n❌ Error: Please specify connection options or use --help for usage');
      process.exit(1);
    }

    // Process each MikroTik device
    const results = [];
    for (const mtDevice of mikrotikDevices) {
      console.log(`\n${'─'.repeat(60)}`);
      console.log(`Processing: ${mtDevice.deviceName} (${mtDevice.ipAddress})`);
      console.log('─'.repeat(60));

      const deviceConfig = {
        host: mtDevice.ipAddress,
        username: mtDevice.username,
        password: mtDevice.password,
        port: mtDevice.apiPort || 8728
      };

      const result = await syncDHCPLeases(deviceConfig, devices, options.dryRun, options.verbose);
      result.mikrotikDevice = {
        id: mtDevice.id,
        name: mtDevice.deviceName
      };
      results.push(result);
    }

    // Print summary
    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log('                         SUMMARY');
    console.log('═══════════════════════════════════════════════════════════════');
    
    let totalStats = {
      totalLeases: 0,
      matchedDevices: 0,
      newBindings: 0,
      updatedBindings: 0,
      skippedLeases: 0,
      errors: 0
    };

    for (const result of results) {
      console.log(`\n📊 ${result.mikrotikDevice.name}:`);
      console.log(`   Total leases:     ${result.statistics.totalLeases}`);
      console.log(`   Matched devices:  ${result.statistics.matchedDevices}`);
      console.log(`   New bindings:     ${result.statistics.newBindings}`);
      console.log(`   Updated bindings: ${result.statistics.updatedBindings}`);
      console.log(`   Skipped:          ${result.statistics.skippedLeases}`);
      console.log(`   Errors:           ${result.statistics.errors}`);

      totalStats.totalLeases += result.statistics.totalLeases;
      totalStats.matchedDevices += result.statistics.matchedDevices;
      totalStats.newBindings += result.statistics.newBindings;
      totalStats.updatedBindings += result.statistics.updatedBindings;
      totalStats.skippedLeases += result.statistics.skippedLeases;
      totalStats.errors += result.statistics.errors;
    }

    if (results.length > 1) {
      console.log('\n📊 TOTAL:');
      console.log(`   Total leases:     ${totalStats.totalLeases}`);
      console.log(`   Matched devices:  ${totalStats.matchedDevices}`);
      console.log(`   New bindings:     ${totalStats.newBindings}`);
      console.log(`   Updated bindings: ${totalStats.updatedBindings}`);
      console.log(`   Skipped:          ${totalStats.skippedLeases}`);
      console.log(`   Errors:           ${totalStats.errors}`);
    }

    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log(options.dryRun ? '✅ Dry run completed' : '✅ Sync completed');
    console.log('═══════════════════════════════════════════════════════════════\n');

    process.exit(totalStats.errors > 0 ? 1 : 0);
  } catch (error) {
    console.error(`\n❌ Fatal error: ${error.message}`);
    process.exit(1);
  }
}

main();





