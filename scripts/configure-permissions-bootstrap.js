/**
 * Configure Strapi Permissions on Bootstrap
 * 
 * This script runs during Strapi bootstrap to configure public API permissions.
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
  'traffic-stat',
  'network',
  'tariff',
];

const actions = ['find', 'findOne', 'create', 'update', 'delete'];

// Custom routes that need public access
const customActions = [
  // MikroTik device custom actions
  'api::mikrotik-device.mikrotik-device.listBridgeHosts',
  'api::mikrotik-device.mikrotik-device.listDHCPLeases',
  'api::mikrotik-device.mikrotik-device.executeDHCPLeasePrint',
  'api::mikrotik-device.mikrotik-device.ping',
  'api::mikrotik-device.mikrotik-device.arpPing',
  'api::mikrotik-device.mikrotik-device.generateRadiusConfig',
  'api::mikrotik-device.mikrotik-device.syncDHCPBindings',
  'api::mikrotik-device.mikrotik-device.previewDHCPBindings',
  'api::mikrotik-device.mikrotik-device.getDHCPBindingStatus',
  'api::mikrotik-device.mikrotik-device.removeDHCPBinding',
  'api::mikrotik-device.mikrotik-device.syncAllDHCPBindings',
  // Device custom actions
  'api::device.device.checkStatus',
  'api::device.device.monitorBandwidth',
  'api::device.device.serviceHealth',
  'api::device.device.mikrotikCheck',
  // Traffic custom actions
  'api::traffic.traffic.getCurrentStats',
  'api::traffic.traffic.analyzeTraffic',
  'api::traffic.traffic.getHistory',
];

module.exports = async (strapi) => {
  // Check if we should skip (to avoid DB lock on restart)
  if (process.env.SKIP_PERMISSIONS_CONFIG === 'true') {
    strapi.log.info('Skipping permissions configuration (SKIP_PERMISSIONS_CONFIG=true)');
    return;
  }

  try {
    strapi.log.info('🔐 Configuring API permissions...');

    // Wait a bit for database to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Get the Public role
    const publicRole = await strapi
      .query('plugin::users-permissions.role')
      .findOne({
        where: { type: 'public' },
      });

    if (!publicRole) {
      strapi.log.warn('Public role not found, skipping permission configuration');
      return;
    }

    // Get existing permissions
    const existingPermissions = await strapi
      .query('plugin::users-permissions.permission')
      .findMany({
        where: { role: publicRole.id },
      });

    const existingActions = new Set(existingPermissions.map(p => p.action));

    let configuredCount = 0;

    // Configure standard CRUD permissions
    for (const contentType of contentTypes) {
      for (const action of actions) {
        const permissionKey = `api::${contentType}.${contentType}.${action}`;
        
        if (!existingActions.has(permissionKey)) {
          try {
            await strapi
              .query('plugin::users-permissions.permission')
              .create({
                data: {
                  action: permissionKey,
                  role: publicRole.id,
                  enabled: true,
                },
              });
            configuredCount++;
          } catch (e) {
            // Permission might already exist, ignore
          }
        }
      }
    }

    // Configure custom action permissions
    for (const action of customActions) {
      if (!existingActions.has(action)) {
        try {
          await strapi
            .query('plugin::users-permissions.permission')
            .create({
              data: {
                action: action,
                role: publicRole.id,
                enabled: true,
              },
            });
          configuredCount++;
        } catch (e) {
          // Permission might already exist, ignore
        }
      }
    }

    if (configuredCount > 0) {
      strapi.log.info(`✅ Configured ${configuredCount} new permissions`);
    } else {
      strapi.log.info('✅ All permissions already configured');
    }

  } catch (error) {
    strapi.log.error('Error configuring permissions:', error.message);
    // Don't throw - let Strapi continue starting
  }
};
