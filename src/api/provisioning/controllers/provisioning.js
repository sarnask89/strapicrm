'use strict';

const provisioningService = require('../../subscription/services/provisioning-service');
const mikrotikServices = require('../../mikrotik-device/services/mikrotik-services');

module.exports = {
  /**
   * Service activator
   */
  async activateService(ctx) {
    const { subscriptionId, deviceId } = ctx.request.body;

    if (!subscriptionId) {
      return ctx.badRequest('Subscription ID is required');
    }

    try {
      const subscription = await ctx.strapi.entityService.findOne('api::subscription.subscription', subscriptionId, {
        populate: ['customer']
      });

      if (!subscription) {
        return ctx.notFound('Subscription not found');
      }

      const result = await provisioningService.activateSubscription(subscription);
      return { data: result };
    } catch (error) {
      return ctx.badRequest(`Service activation failed: ${error.message}`);
    }
  },

  /**
   * VLAN Manager
   */
  async manageVLAN(ctx) {
    const { action, deviceId, vlanId, vlanConfig } = ctx.request.body;

    if (!action || !deviceId) {
      return ctx.badRequest('Action and device ID are required');
    }

    try {
      // Placeholder for VLAN management
      return {
        data: {
          message: 'VLAN management requires device-specific implementation',
          action,
          deviceId,
          vlanId,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`VLAN management failed: ${error.message}`);
    }
  },

  /**
   * DHCP Config
   */
  async manageDHCP(ctx) {
    const { action, deviceId, dhcpConfig } = ctx.request.body;

    if (!action || !deviceId) {
      return ctx.badRequest('Action and device ID are required');
    }

    try {
      const device = await ctx.strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
      if (!device) {
        return ctx.notFound('MikroTik device not found');
      }

      // Placeholder - would use MikroTik API to configure DHCP
      return {
        data: {
          message: 'DHCP configuration requires MikroTik API implementation',
          action,
          deviceId,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`DHCP management failed: ${error.message}`);
    }
  },

  /**
   * RADIUS Config (uses existing MikroTik functionality)
   */
  async manageRadius(ctx) {
    const { action, deviceId, userData, radiusConfig, applyConfig = false } = ctx.request.body;

    if (!action || !deviceId) {
      return ctx.badRequest('Action and device ID are required');
    }

    try {
      const device = await ctx.strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
      if (!device) {
        return ctx.notFound('MikroTik device not found');
      }

      if (action === 'generate' || action === 'apply') {
        const result = await mikrotikServices.generateRadiusConfig(
          device,
          userData || {},
          radiusConfig || {},
          applyConfig || false
        );
        return { data: result };
      }

      return ctx.badRequest(`Unknown RADIUS action: ${action}`);
    } catch (error) {
      return ctx.badRequest(`RADIUS management failed: ${error.message}`);
    }
  }
};

