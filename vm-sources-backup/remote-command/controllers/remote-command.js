'use strict';

const { createCoreController } = require('@strapi/strapi').factories;
const remoteCommandService = require('../../../services/MIKROTIK/remote-command-service');

module.exports = createCoreController('api::remote-command.remote-command', ({ strapi }) => ({
  async execute(ctx) {
    const { id } = ctx.params;

    const command = await strapi.entityService.findOne('api::remote-command.remote-command', id, {
      populate: ['device'],
      publicationState: 'preview',
    });

    if (!command) {
      return ctx.notFound('Polecenie nie znalezione');
    }

    if (!command.device) {
      return ctx.badRequest('Brak urządzenia powiązanego z poleceniem');
    }

    await strapi.entityService.update('api::remote-command.remote-command', id, {
      data: { executionStatus: 'running' },
    });

    const result = await remoteCommandService.execute(command.device, command);

    const updated = await strapi.entityService.update('api::remote-command.remote-command', id, {
      data: {
        executionStatus: result.success ? 'completed' : 'failed',
        lastExecuted: new Date(),
        result: JSON.stringify(result.result ?? null),
        errorMessage: result.success ? null : result.error,
      },
    });

    return { data: updated };
  },
}));


