'use strict';

/**
 * Service do zdalnego wywoływania ping i ARP ping
 */

const mikrotikServices = require('../../mikrotik-device/services/mikrotik-services');

module.exports = {
  /**
   * Wykonaj ping z urządzenia MikroTik
   */
  async pingFromMikrotik(deviceId, target, options = {}) {
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
    
    if (!device) {
      throw new Error(`MikroTik device ${deviceId} not found`);
    }

    if (!target) {
      throw new Error('Target address is required');
    }

    try {
      const result = await mikrotikServices.ping(device, target, {
        count: options.count || 4,
        size: options.size || 64,
        interval: options.interval || 1,
      });

      return {
        success: true,
        deviceId,
        deviceType: 'mikrotik',
        target,
        timestamp: new Date().toISOString(),
        result,
      };
    } catch (error) {
      strapi.log.error(`Error pinging from MikroTik device ${deviceId}:`, error);
      throw error;
    }
  },

  /**
   * Wykonaj ARP ping z urządzenia MikroTik
   */
  async arpPingFromMikrotik(deviceId, target, options = {}) {
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
    
    if (!device) {
      throw new Error(`MikroTik device ${deviceId} not found`);
    }

    if (!target) {
      throw new Error('Target address is required');
    }

    try {
      const result = await mikrotikServices.arpPing(device, target, {
        count: options.count || 4,
        interface: options.interface,
      });

      return {
        success: true,
        deviceId,
        deviceType: 'mikrotik',
        target,
        timestamp: new Date().toISOString(),
        result,
      };
    } catch (error) {
      strapi.log.error(`Error ARP pinging from MikroTik device ${deviceId}:`, error);
      throw error;
    }
  },

  /**
   * Wykonaj ping z wielu urządzeń równolegle
   */
  async pingFromMultipleDevices(deviceIds, target, options = {}) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const result = await this.pingFromMikrotik(deviceId, target, options);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          deviceId,
          deviceType: 'mikrotik',
          target,
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      success: true,
      target,
      totalDevices: deviceIds.length,
      results,
    };
  },

  /**
   * Wykonaj ARP ping z wielu urządzeń równolegle
   */
  async arpPingFromMultipleDevices(deviceIds, target, options = {}) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const result = await this.arpPingFromMikrotik(deviceId, target, options);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          deviceId,
          deviceType: 'mikrotik',
          target,
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      success: true,
      target,
      totalDevices: deviceIds.length,
      results,
    };
  },
};





