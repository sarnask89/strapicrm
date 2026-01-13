'use strict';

/**
 * DHCP Binding Controller
 * 
 * Handles API requests for DHCP lease binding operations:
 * - Sync DHCP leases with database devices
 * - Check binding status
 * - Remove bindings
 */

const dhcpBindingService = require('../../../services/MIKROTIK/dhcp-lease-binding-service');

module.exports = {
  /**
   * Sync DHCP leases for a specific MikroTik device
   * POST /api/dhcp-binding/sync/:mikrotikDeviceId
   */
  async syncDevice(ctx) {
    const { mikrotikDeviceId } = ctx.params;
    const { dryRun = false, updateExisting = true, createMissing = true } = ctx.request.body || {};

    if (!mikrotikDeviceId) {
      return ctx.badRequest('MikroTik device ID is required');
    }

    try {
      // Get MikroTik device from database
      const mikrotikDevice = await strapi.entityService.findOne(
        'api::mikrotik-device.mikrotik-device',
        mikrotikDeviceId,
        {
          fields: ['id', 'deviceName', 'ipAddress', 'username', 'password', 'apiPort']
        }
      );

      if (!mikrotikDevice) {
        return ctx.notFound('MikroTik device not found');
      }

      const deviceConfig = {
        host: mikrotikDevice.ipAddress,
        username: mikrotikDevice.username,
        password: mikrotikDevice.password,
        port: mikrotikDevice.apiPort || 8728
      };

      const result = await dhcpBindingService.syncDHCPLeases(deviceConfig, strapi, {
        dryRun,
        updateExisting,
        createMissing
      });

      return {
        data: {
          mikrotikDevice: {
            id: mikrotikDevice.id,
            name: mikrotikDevice.deviceName
          },
          ...result
        }
      };
    } catch (error) {
      strapi.log.error('Error syncing DHCP leases:', error);
      return ctx.badRequest(`Failed to sync DHCP leases: ${error.message}`);
    }
  },

  /**
   * Sync all MikroTik devices
   * POST /api/dhcp-binding/sync-all
   */
  async syncAll(ctx) {
    const { dryRun = false, updateExisting = true, createMissing = true } = ctx.request.body || {};

    try {
      const result = await dhcpBindingService.syncAllMikrotikDevices(strapi, {
        dryRun,
        updateExisting,
        createMissing
      });

      return { data: result };
    } catch (error) {
      strapi.log.error('Error syncing all DHCP leases:', error);
      return ctx.badRequest(`Failed to sync all DHCP leases: ${error.message}`);
    }
  },

  /**
   * Get binding status for a MAC address
   * GET /api/dhcp-binding/status/:mikrotikDeviceId/:macAddress
   */
  async getStatus(ctx) {
    const { mikrotikDeviceId, macAddress } = ctx.params;

    if (!mikrotikDeviceId || !macAddress) {
      return ctx.badRequest('MikroTik device ID and MAC address are required');
    }

    try {
      const mikrotikDevice = await strapi.entityService.findOne(
        'api::mikrotik-device.mikrotik-device',
        mikrotikDeviceId,
        {
          fields: ['id', 'deviceName', 'ipAddress', 'username', 'password', 'apiPort']
        }
      );

      if (!mikrotikDevice) {
        return ctx.notFound('MikroTik device not found');
      }

      const deviceConfig = {
        host: mikrotikDevice.ipAddress,
        username: mikrotikDevice.username,
        password: mikrotikDevice.password,
        port: mikrotikDevice.apiPort || 8728
      };

      const result = await dhcpBindingService.getBindingStatus(deviceConfig, macAddress);

      return { data: result };
    } catch (error) {
      strapi.log.error('Error getting binding status:', error);
      return ctx.badRequest(`Failed to get binding status: ${error.message}`);
    }
  },

  /**
   * Remove binding from a MAC address
   * DELETE /api/dhcp-binding/remove/:mikrotikDeviceId/:macAddress
   */
  async removeBinding(ctx) {
    const { mikrotikDeviceId, macAddress } = ctx.params;

    if (!mikrotikDeviceId || !macAddress) {
      return ctx.badRequest('MikroTik device ID and MAC address are required');
    }

    try {
      const mikrotikDevice = await strapi.entityService.findOne(
        'api::mikrotik-device.mikrotik-device',
        mikrotikDeviceId,
        {
          fields: ['id', 'deviceName', 'ipAddress', 'username', 'password', 'apiPort']
        }
      );

      if (!mikrotikDevice) {
        return ctx.notFound('MikroTik device not found');
      }

      const deviceConfig = {
        host: mikrotikDevice.ipAddress,
        username: mikrotikDevice.username,
        password: mikrotikDevice.password,
        port: mikrotikDevice.apiPort || 8728
      };

      const result = await dhcpBindingService.removeBinding(deviceConfig, macAddress);

      return { data: result };
    } catch (error) {
      strapi.log.error('Error removing binding:', error);
      return ctx.badRequest(`Failed to remove binding: ${error.message}`);
    }
  },

  /**
   * Dry run sync for preview
   * POST /api/dhcp-binding/preview/:mikrotikDeviceId
   */
  async previewSync(ctx) {
    const { mikrotikDeviceId } = ctx.params;

    if (!mikrotikDeviceId) {
      return ctx.badRequest('MikroTik device ID is required');
    }

    try {
      const mikrotikDevice = await strapi.entityService.findOne(
        'api::mikrotik-device.mikrotik-device',
        mikrotikDeviceId,
        {
          fields: ['id', 'deviceName', 'ipAddress', 'username', 'password', 'apiPort']
        }
      );

      if (!mikrotikDevice) {
        return ctx.notFound('MikroTik device not found');
      }

      const deviceConfig = {
        host: mikrotikDevice.ipAddress,
        username: mikrotikDevice.username,
        password: mikrotikDevice.password,
        port: mikrotikDevice.apiPort || 8728
      };

      const result = await dhcpBindingService.syncDHCPLeases(deviceConfig, strapi, {
        dryRun: true,
        updateExisting: true,
        createMissing: true
      });

      return {
        data: {
          mikrotikDevice: {
            id: mikrotikDevice.id,
            name: mikrotikDevice.deviceName
          },
          preview: true,
          ...result
        }
      };
    } catch (error) {
      strapi.log.error('Error previewing sync:', error);
      return ctx.badRequest(`Failed to preview sync: ${error.message}`);
    }
  }
};





