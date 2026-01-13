'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/invoices/generate',
      handler: 'invoice.generate',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/invoices/:id/process-payment',
      handler: 'invoice.processPayment',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/invoices/customer/:customerId/outstanding',
      handler: 'invoice.outstandingBalance',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};

