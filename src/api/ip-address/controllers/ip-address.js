'use strict';

const ipamService = require('../services/ipam-service');

module.exports = {
  /**
   * Allocate IP address
   */
  async allocate(ctx) {
    const { subscriptionId, deviceId, allocationType = 'dynamic' } = ctx.request.body;

    if (!subscriptionId) {
      return ctx.badRequest('Subscription ID is required');
    }

    try {
      const subscription = await ctx.strapi.entityService.findOne('api::subscription.subscription', subscriptionId);
      if (!subscription) {
        return ctx.notFound('Subscription not found');
      }

      let device = null;
      if (deviceId) {
        device = await ctx.strapi.entityService.findOne('api::device.device', deviceId);
        if (!device) {
          return ctx.notFound('Device not found');
        }
      }

      const result = await ipamService.allocateIP(subscription, device, allocationType);
      return { data: result };
    } catch (error) {
      return ctx.badRequest(`IP allocation failed: ${error.message}`);
    }
  },

  /**
   * Release IP address
   */
  async release(ctx) {
    const { ipAddress } = ctx.request.body;

    if (!ipAddress) {
      return ctx.badRequest('IP address is required');
    }

    try {
      const result = await ipamService.releaseIP(ipAddress);
      return { data: result };
    } catch (error) {
      return ctx.badRequest(`IP release failed: ${error.message}`);
    }
  },

  /**
   * Reserve IP address
   */
  async reserve(ctx) {
    const { ipAddress, subscriptionId, deviceId } = ctx.request.body;

    if (!ipAddress || !subscriptionId) {
      return ctx.badRequest('IP address and subscription ID are required');
    }

    try {
      const subscription = await ctx.strapi.entityService.findOne('api::subscription.subscription', subscriptionId);
      if (!subscription) {
        return ctx.notFound('Subscription not found');
      }

      let device = null;
      if (deviceId) {
        device = await ctx.strapi.entityService.findOne('api::device.device', deviceId);
      }

      const result = await ipamService.reserveIP(ipAddress, subscription, device);
      return { data: result };
    } catch (error) {
      return ctx.badRequest(`IP reservation failed: ${error.message}`);
    }
  },

  /**
   * Get IP info
   */
  async getInfo(ctx) {
    const { ipAddress } = ctx.params;

    if (!ipAddress) {
      return ctx.badRequest('IP address is required');
    }

    try {
      const result = await ipamService.getIPInfo(ipAddress);
      return { data: result };
    } catch (error) {
      return ctx.badRequest(`Failed to get IP info: ${error.message}`);
    }
  },

  /**
   * Get IPs by customer
   */
  async getByCustomer(ctx) {
    const { customerId } = ctx.params;

    if (!customerId) {
      return ctx.badRequest('Customer ID is required');
    }

    try {
      const result = await ipamService.getIPsByCustomer(customerId);
      return { data: result };
    } catch (error) {
      return ctx.badRequest(`Failed to get customer IPs: ${error.message}`);
    }
  },

  /**
   * Get subnet utilization
   */
  async getSubnetUtilization(ctx) {
    const { subnetId } = ctx.params;

    if (!subnetId) {
      return ctx.badRequest('Subnet ID is required');
    }

    try {
      const result = await ipamService.getSubnetUtilization(subnetId);
      return { data: result };
    } catch (error) {
      return ctx.badRequest(`Failed to get subnet utilization: ${error.message}`);
    }
  },

  /**
   * List all subnets
   */
  async listSubnets(ctx) {
    try {
      // This would query a subnet content type if it exists
      // For now, return a placeholder
      return {
        data: {
          message: 'Subnet management requires subnet content type',
          subnets: []
        }
      };
    } catch (error) {
      return ctx.badRequest(`Failed to list subnets: ${error.message}`);
    }
  },

  /**
   * IPv6 management
   */
  async ipv6Manage(ctx) {
    const { action, ipv6Address, subscriptionId } = ctx.request.body;

    if (!action || !ipv6Address) {
      return ctx.badRequest('Action and IPv6 address are required');
    }

    try {
      // Placeholder for IPv6 management
      return {
        data: {
          message: 'IPv6 management requires implementation',
          action,
          ipv6Address,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`IPv6 operation failed: ${error.message}`);
    }
  }
};

