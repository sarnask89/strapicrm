'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/bandwidth/monitor',
      handler: 'bandwidth.monitor',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/bandwidth/analyze',
      handler: 'bandwidth.analyzeTraffic',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/bandwidth/qos-policies',
      handler: 'bandwidth.getQoSPolicies',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/bandwidth/usage-report',
      handler: 'bandwidth.getUsageReport',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};




