'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::support-ticket.support-ticket', ({ strapi }) => ({
  async updateStatus(ctx) {
    const { id } = ctx.params;
    const { status } = ctx.request.body;
    
    const ticket = await strapi.entityService.findOne('api::support-ticket.support-ticket', id);

    if (!ticket) {
      return ctx.notFound('Zgłoszenie nie znalezione');
    }

    const updated = await strapi.entityService.update('api::support-ticket.support-ticket', id, {
      data: { status }
    });

    return { data: updated };
  },
}));
