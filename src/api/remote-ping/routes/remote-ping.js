'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/remote-ping/ping',
      handler: 'remote-ping.pingFromDevice',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/remote-ping/arp-ping',
      handler: 'remote-ping.arpPingFromDevice',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/remote-ping/ping-multiple',
      handler: 'remote-ping.pingFromMultiple',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/remote-ping/arp-ping-multiple',
      handler: 'remote-ping.arpPingFromMultiple',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};





