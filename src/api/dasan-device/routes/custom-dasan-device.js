'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/dasan-devices/:id/execute-command',
      handler: 'dasan-device.executeCommand',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};





