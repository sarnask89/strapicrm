'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/monitoring/device-status',
      handler: 'monitoring.deviceStatus',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/monitoring/performance',
      handler: 'monitoring.performanceMetrics',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/monitoring/topology',
      handler: 'monitoring.networkTopology',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/monitoring/alerts',
      handler: 'monitoring.alerts',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};




