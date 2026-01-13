'use strict';

const monitoringService = require('../../device/services/monitoring-service');

module.exports = {
  /**
   * Monitor bandwidth for all devices or specific device
   */
  async monitor(ctx) {
    const { deviceId, subscriptionId } = ctx.query;

    try {
      if (deviceId) {
        const device = await ctx.strapi.entityService.findOne('api::device.device', deviceId, {
          populate: ['subscription']
        });

        if (!device) {
          return ctx.notFound('Device not found');
        }

        const result = await monitoringService.monitorBandwidth(
          device,
          device.subscription,
          {}
        );

        return { data: result };
      }

      // Get all devices if no deviceId specified
      const devices = await ctx.strapi.entityService.findMany('api::device.device', {
        populate: ['subscription']
      });

      const results = await Promise.all(
        devices.map(device => 
          monitoringService.monitorBandwidth(device, device.subscription || {}, {})
            .catch(err => ({ deviceId: device.id, error: err.message }))
        )
      );

      return { data: results };
    } catch (error) {
      return ctx.badRequest(`Bandwidth monitoring failed: ${error.message}`);
    }
  },

  /**
   * Traffic analysis
   */
  async analyzeTraffic(ctx) {
    const { deviceId, deviceType, duration = 10, storeSnapshot = false } = ctx.query;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('Device ID and device type are required');
    }

    try {
      const trafficService = require('../../traffic/services/traffic');
      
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

      const durationSeconds = parseInt(duration) || 10;
      const analysis = await trafficService.analyzeTraffic(deviceConfig, deviceType, durationSeconds);

      if (storeSnapshot === 'true' || storeSnapshot === true) {
        const deviceRelation = deviceType === 'mikrotik' 
          ? { mikrotikDevice: deviceId }
          : { dasanDevice: deviceId };
        await trafficService.storeSnapshot(ctx.strapi, deviceId, deviceType, analysis, deviceRelation);
      }

      return { data: analysis };
    } catch (error) {
      return ctx.badRequest(`Traffic analysis failed: ${error.message}`);
    }
  },

  /**
   * QoS Policies management
   */
  async getQoSPolicies(ctx) {
    try {
      // Placeholder for QoS policies
      return {
        data: {
          message: 'QoS policies management requires implementation',
          policies: []
        }
      };
    } catch (error) {
      return ctx.badRequest(`Failed to get QoS policies: ${error.message}`);
    }
  },

  /**
   * Usage reports
   */
  async getUsageReport(ctx) {
    const { subscriptionId, startDate, endDate } = ctx.query;

    try {
      // Placeholder for usage reports
      return {
        data: {
          message: 'Usage reports require data collection',
          subscriptionId,
          startDate,
          endDate,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Failed to get usage report: ${error.message}`);
    }
  }
};

