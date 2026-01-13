'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/subscriptions/:id/activate',
      handler: 'subscription.activate',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/subscriptions/:id/deactivate',
      handler: 'subscription.deactivate',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/subscriptions/:id/modify',
      handler: 'subscription.modify',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};

