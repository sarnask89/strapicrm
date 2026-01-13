'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/devices/:id/status',
      handler: 'api::device.device.checkStatus',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/devices/:id/bandwidth',
      handler: 'api::device.device.monitorBandwidth',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/devices/:id/health',
      handler: 'api::device.device.serviceHealth',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/devices/:id/mikrotik-check',
      handler: 'api::device.device.mikrotikCheck',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};

