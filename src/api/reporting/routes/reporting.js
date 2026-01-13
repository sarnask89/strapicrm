'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/reports/network',
      handler: 'reporting.networkReport',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/reports/customers',
      handler: 'reporting.customerReport',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/reports/financial',
      handler: 'reporting.financialReport',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/reports/analytics',
      handler: 'reporting.analyticsDashboard',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};




