'use strict';

const { createCoreController } = require('@strapi/strapi').factories;
const remotePingService = require('../services/remote-ping-service');

module.exports = createCoreController('api::remote-ping.remote-ping', ({ strapi }) => ({
  /**
   * Wykonaj ping z urządzenia MikroTik
   */
  async pingFromDevice(ctx) {
    const { deviceId, deviceType, target } = ctx.request.body;

    if (!deviceId || !deviceType || !target) {
      return ctx.badRequest('deviceId, deviceType, and target are required');
    }

    if (deviceType !== 'mikrotik') {
      return ctx.badRequest('Only mikrotik device type is currently supported');
    }

    try {
      const options = {
        count: ctx.request.body.count || 4,
        size: ctx.request.body.size || 64,
        interval: ctx.request.body.interval || 1,
      };

      const result = await remotePingService.pingFromMikrotik(deviceId, target, options);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in pingFromDevice:', error);
      return ctx.badRequest(`Failed to ping: ${error.message}`);
    }
  },

  /**
   * Wykonaj ARP ping z urządzenia MikroTik
   */
  async arpPingFromDevice(ctx) {
    const { deviceId, deviceType, target } = ctx.request.body;

    if (!deviceId || !deviceType || !target) {
      return ctx.badRequest('deviceId, deviceType, and target are required');
    }

    if (deviceType !== 'mikrotik') {
      return ctx.badRequest('Only mikrotik device type is currently supported');
    }

    try {
      const options = {
        count: ctx.request.body.count || 4,
        interface: ctx.request.body.interface,
      };

      const result = await remotePingService.arpPingFromMikrotik(deviceId, target, options);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in arpPingFromDevice:', error);
      return ctx.badRequest(`Failed to ARP ping: ${error.message}`);
    }
  },

  /**
   * Wykonaj ping z wielu urządzeń
   */
  async pingFromMultiple(ctx) {
    const { deviceIds, deviceType, target } = ctx.request.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return ctx.badRequest('deviceIds array is required');
    }

    if (!deviceType || !target) {
      return ctx.badRequest('deviceType and target are required');
    }

    if (deviceType !== 'mikrotik') {
      return ctx.badRequest('Only mikrotik device type is currently supported');
    }

    try {
      const options = {
        count: ctx.request.body.count || 4,
        size: ctx.request.body.size || 64,
        interval: ctx.request.body.interval || 1,
      };

      const result = await remotePingService.pingFromMultipleDevices(deviceIds, target, options);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in pingFromMultiple:', error);
      return ctx.badRequest(`Failed to ping from multiple devices: ${error.message}`);
    }
  },

  /**
   * Wykonaj ARP ping z wielu urządzeń
   */
  async arpPingFromMultiple(ctx) {
    const { deviceIds, deviceType, target } = ctx.request.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return ctx.badRequest('deviceIds array is required');
    }

    if (!deviceType || !target) {
      return ctx.badRequest('deviceType and target are required');
    }

    if (deviceType !== 'mikrotik') {
      return ctx.badRequest('Only mikrotik device type is currently supported');
    }

    try {
      const options = {
        count: ctx.request.body.count || 4,
        interface: ctx.request.body.interface,
      };

      const result = await remotePingService.arpPingFromMultipleDevices(deviceIds, target, options);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in arpPingFromMultiple:', error);
      return ctx.badRequest(`Failed to ARP ping from multiple devices: ${error.message}`);
    }
  },
};

