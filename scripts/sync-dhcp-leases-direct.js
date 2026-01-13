#!/usr/bin/env node

/**
 * DHCP Lease Sync Script - Direct Database Version
 * 
 * Standalone script that connects directly to SQLite database
 * and MikroTik devices to sync DHCP leases.
 * 
 * Usage:
 *   node scripts/sync-dhcp-leases-direct.js --host 192.168.1.1 --user admin --password secret
 *   node scripts/sync-dhcp-leases-direct.js --host 192.168.1.1 --user admin --password secret --dry-run
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

// Try to load better-sqlite3 or sqlite3
let Database;
try {
  Database = require('better-sqlite3');
} catch (e) {
  try {
    Database = require('sqlite3').verbose().Database;
  } catch (e2) {
    console.error('❌ No SQLite library found. Please install better-sqlite3 or sqlite3');
    process.exit(1);
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const options = {
  host: null,
  user: null,
  password: null,
  port: 8728,
  dbPath: path.join(process.cwd(), '.tmp/data.db'),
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
    case '--db':
      options.dbPath = args[++i];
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
DHCP Lease Sync Script - Direct Database Version
=================================================

Syncs DHCP leases from MikroTik devices with SQLite database.

Usage:
  node scripts/sync-dhcp-leases-direct.js [options]

Options:
  --host <ip>         MikroTik device IP address (required)
  --user <username>   MikroTik username (required)
  --password <pass>   MikroTik password (required)
  --port <port>       MikroTik API port (default: 8728)
  --db <path>         Path to SQLite database (default: .tmp/data.db)
  --dry-run           Preview changes without applying them
  --verbose           Show detailed output
  --help, -h          Show this help message

Examples:
  # Sync DHCP leases
  node scripts/sync-dhcp-leases-direct.js --host 10.0.222.1 --user admin --password admin

  # Dry run
  node scripts/sync-dhcp-leases-direct.js --host 10.0.222.1 --user admin --password admin --dry-run
`);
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

// Get devices from SQLite database
function getDevicesFromDB(dbPath) {
  console.log(`\n📦 Reading devices from database: ${dbPath}`);
  
  if (!fs.existsSync(dbPath)) {
    throw new Error(`Database file not found: ${dbPath}`);
  }

  const db = new Database(dbPath);
  
  let devices;
  try {
    // Query devices table
    const stmt = db.prepare(`
      SELECT id, name, mac_address as macAddress, ip_address as ipAddress, hostname
      FROM devices
      WHERE mac_address IS NOT NULL AND mac_address != ''
    `);
    devices = stmt.all();
  } catch (e) {
    // Try alternative column names (Strapi uses snake_case in DB)
    try {
      const stmt = db.prepare(`
        SELECT id, name, "macAddress", "ipAddress", hostname
        FROM devices
        WHERE "macAddress" IS NOT NULL AND "macAddress" != ''
      `);
      devices = stmt.all();
    } catch (e2) {
      // List available tables and columns for debugging
      const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
      console.log('Available tables:', tables.map(t => t.name).join(', '));
      
      // Check if devices table exists
      const devicesExists = tables.find(t => t.name === 'devices');
      if (devicesExists) {
        const columns = db.prepare("PRAGMA table_info(devices)").all();
        console.log('Devices table columns:', columns.map(c => c.name).join(', '));
      }
      
      throw new Error('Could not query devices table');
    }
  }
  
  db.close();
  
  console.log(`   Found ${devices.length} devices with MAC addresses`);
  return devices;
}

// Update device in database
function updateDeviceInDB(dbPath, deviceId, ipAddress, dhcpLeaseId) {
  const db = new Database(dbPath);
  
  try {
    const stmt = db.prepare(`
      UPDATE devices 
      SET ip_address = ?, dhcp_lease_id = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    stmt.run(ipAddress, dhcpLeaseId, deviceId);
  } catch (e) {
    // Try alternative column names
    const stmt = db.prepare(`
      UPDATE devices 
      SET "ipAddress" = ?, "dhcpLeaseId" = ?, "updatedAt" = datetime('now')
      WHERE id = ?
    `);
    stmt.run(ipAddress, dhcpLeaseId, deviceId);
  }
  
  db.close();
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
async function syncDHCPLeases() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('     DHCP Lease Sync Script - Direct Database Version');
  console.log('═══════════════════════════════════════════════════════════════');
  
  if (options.dryRun) {
    console.log('\n⚠️  DRY RUN MODE - No changes will be made');
  }

  if (!options.host || !options.user || !options.password) {
    console.log('\n❌ Error: --host, --user, and --password are required');
    console.log('   Use --help for usage information');
    process.exit(1);
  }

  const result = {
    success: false,
    statistics: {
      totalLeases: 0,
      matchedDevices: 0,
      newBindings: 0,
      updatedBindings: 0,
      skippedLeases: 0,
      errors: 0
    },
    bindings: []
  };

  try {
    // Get devices from database
    const devices = getDevicesFromDB(options.dbPath);
    
    // Create MAC address lookup map
    const devicesByMac = new Map();
    devices.forEach(device => {
      if (device.macAddress) {
        const normalizedMac = device.macAddress.toUpperCase().replace(/[:-]/g, ':');
        devicesByMac.set(normalizedMac, device);
      }
    });

    // Connect to MikroTik
    console.log(`\n🔌 Connecting to MikroTik at ${options.host}:${options.port}...`);
    
    const connection = new RouterOSAPI({
      host: options.host,
      user: options.user,
      password: options.password,
      port: options.port,
      timeout: 30,
    });

    await connection.connect();
    console.log('✅ Connected successfully');

    // Get DHCP leases
    console.log('\n📋 Fetching DHCP leases...');
    const leases = await getDHCPLeases(connection);
    result.statistics.totalLeases = leases.length;
    console.log(`   Found ${leases.length} DHCP leases`);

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
            if (options.verbose) {
              console.log(`   ⏭️  ${macAddress} -> Already bound (${existingSnmsId})`);
            }
            continue;
          }
        }

        // Generate new SNMS ID
        const newSnmsId = generateUniqueId(macAddress, matchedDevice.id);
        const cleanComment = currentComment.replace(/SNMS-[A-F0-9]{8}-\d+/g, '').trim();
        const newComment = cleanComment ? `${newSnmsId} | ${cleanComment}` : newSnmsId;

        if (!options.dryRun) {
          try {
            // Update MikroTik lease comment
            await updateLeaseComment(connection, leaseId, newComment);
            
            // Update device in database
            updateDeviceInDB(options.dbPath, matchedDevice.id, lease.address, newSnmsId);
            
            if (existingSnmsId) {
              result.statistics.updatedBindings++;
              console.log(`   🔄 ${macAddress} -> Updated: ${newSnmsId} (Device: ${matchedDevice.name || matchedDevice.id})`);
            } else {
              result.statistics.newBindings++;
              console.log(`   ✅ ${macAddress} -> New: ${newSnmsId} (Device: ${matchedDevice.name || matchedDevice.id})`);
            }
          } catch (error) {
            result.statistics.errors++;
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

        result.bindings.push({
          macAddress,
          ipAddress: lease.address,
          deviceId: matchedDevice.id,
          snmsId: newSnmsId
        });
      } else {
        result.statistics.skippedLeases++;
        if (options.verbose) {
          console.log(`   ⚠️  ${macAddress} -> No matching device in database`);
        }
      }
    }

    await connection.close();
    result.success = true;

    // Print summary
    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log('                         SUMMARY');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log(`\n📊 Statistics:`);
    console.log(`   Total leases:     ${result.statistics.totalLeases}`);
    console.log(`   Matched devices:  ${result.statistics.matchedDevices}`);
    console.log(`   New bindings:     ${result.statistics.newBindings}`);
    console.log(`   Updated bindings: ${result.statistics.updatedBindings}`);
    console.log(`   Skipped:          ${result.statistics.skippedLeases}`);
    console.log(`   Errors:           ${result.statistics.errors}`);
    
    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log(options.dryRun ? '✅ Dry run completed' : '✅ Sync completed');
    console.log('═══════════════════════════════════════════════════════════════\n');

    process.exit(result.statistics.errors > 0 ? 1 : 0);
  } catch (error) {
    console.error(`\n❌ Fatal error: ${error.message}`);
    if (options.verbose) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

syncDHCPLeases();





