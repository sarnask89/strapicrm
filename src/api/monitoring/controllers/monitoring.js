'use strict';

const monitoringService = require('../../device/services/monitoring-service');

module.exports = {
  /**
   * Device status monitoring
   */
  async deviceStatus(ctx) {
    const { deviceIds } = ctx.query;
    
    try {
      const deviceIdList = deviceIds ? deviceIds.split(',') : null;
      
      const devices = deviceIdList
        ? await Promise.all(
            deviceIdList.map(id => 
              strapi.entityService.findOne('api::device.device', id.trim())
            )
          )
        : await strapi.entityService.findMany('api::device.device');

      const results = await Promise.all(
        devices
          .filter(d => d)
          .map(device => 
            monitoringService.checkDeviceStatus(device, {})
              .then(status => ({ deviceId: device.id, status }))
              .catch(err => ({ deviceId: device.id, error: err.message }))
          )
      );

      return { data: results };
    } catch (error) {
      return ctx.badRequest(`Device status check failed: ${error.message}`);
    }
  },

  /**
   * Performance metrics
   */
  async performanceMetrics(ctx) {
    const { deviceId } = ctx.query;

    try {
      if (!deviceId) {
        return ctx.badRequest('Device ID is required');
      }

      const device = await ctx.strapi.entityService.findOne('api::device.device', deviceId, {
        populate: ['subscription']
      });

      if (!device) {
        return ctx.notFound('Device not found');
      }

      const stats = await monitoringService.getNetworkStatistics(device, {});
      return { data: stats };
    } catch (error) {
      return ctx.badRequest(`Performance metrics failed: ${error.message}`);
    }
  },

  /**
   * Network topology
   */
  async networkTopology(ctx) {
    try {
      // Get all devices and their relationships
      const devices = await ctx.strapi.entityService.findMany('api::device.device', {
        populate: ['customer', 'subscription', 'mikrotikDevice', 'dasanDevice']
      });

      const topology = devices.map(device => ({
        id: device.id,
        name: device.hostname || `Device ${device.id}`,
        ip: device.ipAddress,
        type: device.deviceType,
        connections: []
      }));

      return {
        data: {
          nodes: topology,
          links: [],
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Network topology failed: ${error.message}`);
    }
  },

  /**
   * Alert manager
   */
  async alerts(ctx) {
    const { deviceId, severity, resolved } = ctx.query;

    try {
      // Placeholder for alert management
      return {
        data: {
          message: 'Alert management requires alert system implementation',
          filters: { deviceId, severity, resolved },
          alerts: [],
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Alert retrieval failed: ${error.message}`);
    }
  }
};

