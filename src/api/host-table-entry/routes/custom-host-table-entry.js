'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/host-table-entries/collect',
      handler: 'host-table-entry.collect',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/host-table-entries/collect-all',
      handler: 'host-table-entry.collectAll',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/host-table-entries/customer/:customerId',
      handler: 'host-table-entry.getByCustomer',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/host-table-entries/source-device',
      handler: 'host-table-entry.getBySourceDevice',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/host-table-entries/host-history',
      handler: 'host-table-entry.getHostHistory',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/host-table-entries/host-counts-by-node',
      handler: 'host-table-entry.getHostCountsByNode',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/host-table-entries/run-monitoring',
      handler: 'host-table-entry.runMonitoring',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/host-table-entries/check-alerts',
      handler: 'host-table-entry.checkAlerts',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};

