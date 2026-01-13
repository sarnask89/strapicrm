'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::dasan-device.dasan-device', ({ strapi }) => ({
  async executeCommand(ctx) {
    const { id } = ctx.params;
    
    const device = await strapi.entityService.findOne('api::dasan-device.dasan-device', id, {
      populate: ['commands']
    });

    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    const { commandId } = ctx.request.body;
    
    if (!commandId) {
      return ctx.badRequest('Brak ID polecenia');
    }

    const command = await strapi.entityService.findOne('api::remote-command.remote-command', commandId, {
      populate: ['device']
    });

    if (!command) {
      return ctx.notFound('Polecenie nie znalezione');
    }

    if (command.device?.id !== parseInt(id)) {
      return ctx.badRequest('Polecenie nie jest powiązane z tym urządzeniem');
    }

    const dasanCli = require('../services/dasan-cli');
    const result = await dasanCli.executeCommand(device, command);

    return { data: result };
  },
}));





