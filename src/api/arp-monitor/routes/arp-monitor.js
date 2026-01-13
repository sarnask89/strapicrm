'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/arp-monitor/arp-table',
      handler: 'arp-monitor.getARPTable',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/arp-monitor/arp-tables-multiple',
      handler: 'arp-monitor.getARPTablesFromMultiple',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/arp-monitor/monitor-ip',
      handler: 'arp-monitor.monitorIPAddress',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/arp-monitor/monitor-mac',
      handler: 'arp-monitor.monitorMACAddress',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/arp-monitor/access-node/:nodeId',
      handler: 'arp-monitor.getARPFromAccessNode',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};





