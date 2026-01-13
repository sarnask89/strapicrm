'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/devices/:id/status',
      handler: 'device.checkStatus',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/devices/:id/bandwidth',
      handler: 'device.monitorBandwidth',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/devices/:id/health',
      handler: 'device.serviceHealth',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/devices/:id/mikrotik-check',
      handler: 'device.mikrotikCheck',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};

