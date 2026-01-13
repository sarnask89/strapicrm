'use strict';

/**
 * host-table-entry router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/host-table-entries',
      handler: 'host-table-entry.find',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/host-table-entries/:id',
      handler: 'host-table-entry.findOne',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/host-table-entries',
      handler: 'host-table-entry.create',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'PUT',
      path: '/host-table-entries/:id',
      handler: 'host-table-entry.update',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'DELETE',
      path: '/host-table-entries/:id',
      handler: 'host-table-entry.delete',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};





