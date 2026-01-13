'use strict';

/**
 * remote-command service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::remote-command.remote-command');

