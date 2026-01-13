'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/traffic/stats',
      handler: 'traffic.getCurrentStats',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/traffic/analyze',
      handler: 'traffic.analyzeTraffic',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/traffic/history',
      handler: 'traffic.getHistory',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};




