'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::subscription.subscription', ({ strapi }) => ({
  async create(ctx) {
    // Remove subscriptionId if it exists (it's not in schema)
    if (ctx.request.body.data) {
      delete ctx.request.body.data.subscriptionId;
    }
    // Call parent create method
    return await super.create(ctx);
  },

  async update(ctx) {
    // Remove subscriptionId if it exists (it's not in schema)
    if (ctx.request.body.data) {
      delete ctx.request.body.data.subscriptionId;
    }
    // Call parent update method
    return await super.update(ctx);
  },

  async activate(ctx) {
    const { id } = ctx.params;
    
    const subscription = await strapi.entityService.findOne('api::subscription.subscription', id, {
      populate: ['customer', 'devices', 'devices.dasanDevice']
    });

    if (!subscription) {
      return ctx.notFound('Subskrypcja nie znaleziona');
    }

    const provisioningService = require('../services/provisioning-service');
    const networkDevice = subscription.devices?.[0]?.dasanDevice;
    
    if (!networkDevice) {
      return ctx.badRequest('Brak urz??dzenia sieciowego powi??zanego z subskrypcj??');
    }

    const result = await provisioningService.activateService(
      subscription.customer,
      subscription,
      subscription.devices?.[0],
      networkDevice
    );

    if (result.success) {
      await strapi.entityService.update('api::subscription.subscription', id, {
        data: { status: 'active' }
      });
    }

    return { data: result };
  },

  async deactivate(ctx) {
    const { id } = ctx.params;
    
    const subscription = await strapi.entityService.findOne('api::subscription.subscription', id, {
      populate: ['customer', 'devices', 'devices.dasanDevice']
    });

    if (!subscription) {
      return ctx.notFound('Subskrypcja nie znaleziona');
    }

    const provisioningService = require('../services/provisioning-service');
    const networkDevice = subscription.devices?.[0]?.dasanDevice;
    
    const result = await provisioningService.deactivateService(
      subscription,
      networkDevice,
      subscription.devices?.[0]
    );

    if (result.success) {
      await strapi.entityService.update('api::subscription.subscription', id, {
        data: { status: 'cancelled' }
      });
    }

    return { data: result };
  },

  async modify(ctx) {
    const { id } = ctx.params;
    const { newPlan } = ctx.request.body;
    
    const subscription = await strapi.entityService.findOne('api::subscription.subscription', id, {
      populate: ['customer', 'devices', 'devices.dasanDevice']
    });

    if (!subscription) {
      return ctx.notFound('Subskrypcja nie znaleziona');
    }

    const provisioningService = require('../services/provisioning-service');
    const networkDevice = subscription.devices?.[0]?.dasanDevice;
    
    const result = await provisioningService.modifyService(
      subscription,
      newPlan,
      networkDevice,
      subscription.devices?.[0]
    );

    if (result.success) {
      await strapi.entityService.update('api::subscription.subscription', id, {
        data: {
          planName: newPlan.planName,
          bandwidthDown: newPlan.bandwidthDown,
          bandwidthUp: newPlan.bandwidthUp,
          price: newPlan.price
        }
      });
    }

    return { data: result };
  }
}));

