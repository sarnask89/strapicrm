'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/remote-commands/:id/execute',
      handler: 'remote-command.execute',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};

