/**
 * Configure Strapi Permissions Script
 * 
 * This script configures permissions for all content types in the Public role.
 * Run this script when Strapi is running to enable API access.
 * 
 * Usage:
 *   node scripts/configure-permissions.js
 * 
 * Or via Strapi console:
 *   npm run console
 *   > require('./scripts/configure-permissions.js')
 */

'use strict';

const contentTypes = [
  'customer',
  'device',
  'invoice',
  'subscription',
  'support-ticket',
  'mikrotik-device',
  'dasan-device',
  'remote-command',
];

const actions = ['find', 'findOne', 'create', 'update', 'delete'];

async function configurePermissions(strapi) {
  try {
    console.log('🔐 Starting permission configuration...\n');

    // Get the Public role
    const publicRole = await strapi
      .query('plugin::users-permissions.role')
      .findOne({
        where: { type: 'public' },
      });

    if (!publicRole) {
      console.error('❌ Public role not found!');
      return;
    }

    console.log(`✅ Found Public role (ID: ${publicRole.id})\n`);

    // Get all permissions for the Public role
    const existingPermissions = await strapi
      .query('plugin::users-permissions.permission')
      .findMany({
        where: {
          role: publicRole.id,
        },
      });

    console.log(`📋 Found ${existingPermissions.length} existing permissions\n`);

    let configuredCount = 0;
    let createdCount = 0;
    let updatedCount = 0;

    // Configure permissions for each content type
    for (const contentType of contentTypes) {
      console.log(`📦 Configuring permissions for: ${contentType}`);

      for (const action of actions) {
        const permissionKey = `api::${contentType}.${contentType}.${action}`;

        // Check if permission already exists
        const existingPermission = existingPermissions.find(
          (p) => p.action === permissionKey
        );

        if (existingPermission) {
          // Update existing permission to enabled
          if (!existingPermission.enabled) {
            await strapi
              .query('plugin::users-permissions.permission')
              .update({
                where: { id: existingPermission.id },
                data: { enabled: true },
              });
            updatedCount++;
            console.log(`   ✅ Updated: ${action} (was disabled)`);
          } else {
            console.log(`   ✓ Already enabled: ${action}`);
          }
        } else {
          // Create new permission
          await strapi
            .query('plugin::users-permissions.permission')
            .create({
              data: {
                action: permissionKey,
                role: publicRole.id,
                enabled: true,
              },
            });
          createdCount++;
          console.log(`   ✅ Created: ${action}`);
        }
        configuredCount++;
      }
      console.log('');
    }

    console.log('📊 Summary:');
    console.log(`   Total permissions configured: ${configuredCount}`);
    console.log(`   New permissions created: ${createdCount}`);
    console.log(`   Permissions updated: ${updatedCount}`);
    console.log('\n✅ Permission configuration completed!\n');

    // Test endpoints
    console.log('🧪 Testing endpoints...\n');
    const testEndpoints = [
      '/api/customers',
      '/api/devices',
      '/api/invoices',
      '/api/subscriptions',
      '/api/mikrotik-devices',
      '/api/support-tickets',
    ];

    for (const endpoint of testEndpoints) {
      try {
        const response = await fetch(`http://localhost:1337${endpoint}`);
        const status = response.status;
        if (status === 200 || status === 403) {
          console.log(`   ${status === 200 ? '✅' : '⚠️ '} ${endpoint}: ${status}`);
        } else {
          console.log(`   ❌ ${endpoint}: ${status}`);
        }
      } catch (error) {
        console.log(`   ⚠️  ${endpoint}: Error - ${error.message}`);
      }
    }

    console.log('\n🎉 Done! Permissions are now configured.\n');
  } catch (error) {
    console.error('❌ Error configuring permissions:', error);
    throw error;
  }
}

// If running as standalone script
if (require.main === module) {
  // This will be run via Strapi console or bootstrap
  console.log('⚠️  This script should be run via Strapi console or bootstrap.');
  console.log('   Run: npm run console');
  console.log('   Then: require("./scripts/configure-permissions.js")');
  console.log('\n   Or add to src/index.ts bootstrap function.\n');
}

module.exports = configurePermissions;

