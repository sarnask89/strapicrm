'use strict';

const trafficService = require('../services/traffic');

module.exports = {
  /**
   * Get current interface statistics
   */
  async getCurrentStats(ctx) {
    const { deviceId, deviceType } = ctx.query;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('Device ID and device type are required');
    }

    try {
      let device = null;
      let deviceConfig = {};

      if (deviceType === 'mikrotik') {
        device = await ctx.strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
        if (!device) {
          return ctx.notFound('MikroTik device not found');
        }
        deviceConfig = {
          host: device.ipAddress,
          community: device.snmpCommunity || 'public',
          port: device.snmpPort || 161,
          snmpVersion: device.snmpVersion || '2c'
        };
      } else if (deviceType === 'dasan') {
        device = await ctx.strapi.entityService.findOne('api::dasan-device.dasan-device', deviceId);
        if (!device) {
          return ctx.notFound('DASAN device not found');
        }
        deviceConfig = {
          host: device.ipAddress,
          community: device.snmpCommunity || 'public',
          port: device.snmpPort || 161,
          snmpVersion: device.snmpVersion || '2c'
        };
      } else {
        return ctx.badRequest('Unsupported device type. Use "mikrotik" or "dasan"');
      }

      const stats = await trafficService.getCurrentStats(deviceConfig, deviceType);
      
      return {
        data: {
          deviceId,
          deviceType,
          deviceName: device.deviceName || device.hostname,
          interfaces: stats,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Failed to get interface stats: ${error.message}`);
    }
  },

  /**
   * Analyze traffic over time period
   */
  async analyzeTraffic(ctx) {
    const { deviceId, deviceType, duration = 10, storeSnapshot = false } = ctx.request.body;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('Device ID and device type are required');
    }

    const durationSeconds = parseInt(duration) || 10;
    if (durationSeconds < 1 || durationSeconds > 300) {
      return ctx.badRequest('Duration must be between 1 and 300 seconds');
    }

    try {
      let device = null;
      let deviceConfig = {};
      let deviceRelation = {};

      if (deviceType === 'mikrotik') {
        device = await ctx.strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
        if (!device) {
          return ctx.notFound('MikroTik device not found');
        }
        deviceConfig = {
          host: device.ipAddress,
          community: device.snmpCommunity || 'public',
          port: device.snmpPort || 161,
          snmpVersion: device.snmpVersion || '2c'
        };
        deviceRelation = { mikrotikDevice: deviceId };
      } else if (deviceType === 'dasan') {
        device = await ctx.strapi.entityService.findOne('api::dasan-device.dasan-device', deviceId);
        if (!device) {
          return ctx.notFound('DASAN device not found');
        }
        deviceConfig = {
          host: device.ipAddress,
          community: device.snmpCommunity || 'public',
          port: device.snmpPort || 161,
          snmpVersion: device.snmpVersion || '2c'
        };
        deviceRelation = { dasanDevice: deviceId };
      } else {
        return ctx.badRequest('Unsupported device type. Use "mikrotik" or "dasan"');
      }

      // Perform traffic analysis
      const analysis = await trafficService.analyzeTraffic(deviceConfig, deviceType, durationSeconds);

      // Store snapshot if requested
      if (storeSnapshot) {
        await trafficService.storeSnapshot(ctx.strapi, deviceId, deviceType, analysis, deviceRelation);
      }

      return { data: analysis };
    } catch (error) {
      return ctx.badRequest(`Traffic analysis failed: ${error.message}`);
    }
  },

  /**
   * Get historical traffic data
   */
  async getHistory(ctx) {
    const { deviceId, startDate, endDate, interfaceName } = ctx.query;

    if (!deviceId) {
      return ctx.badRequest('Device ID is required');
    }

    try {
      const start = startDate || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(); // Default: last 24h
      const end = endDate || new Date().toISOString();

      const history = await trafficService.getHistoricalData(
        ctx.strapi,
        deviceId,
        start,
        end,
        interfaceName
      );

      return {
        data: {
          deviceId,
          period: { startDate: start, endDate: end },
          records: history,
          count: history.length
        }
      };
    } catch (error) {
      return ctx.badRequest(`Failed to get traffic history: ${error.message}`);
    }
  }
};




