'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/dhcp-monitor/dhcp-leases',
      handler: 'dhcp-monitor.getDHCPLeases',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/dhcp-monitor/dhcp-leases-multiple',
      handler: 'dhcp-monitor.getDHCPLeasesFromMultiple',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/dhcp-monitor/monitor-ip',
      handler: 'dhcp-monitor.monitorIPAddress',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/dhcp-monitor/monitor-mac',
      handler: 'dhcp-monitor.monitorMACAddress',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/dhcp-monitor/monitor-status',
      handler: 'dhcp-monitor.monitorByStatus',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/dhcp-monitor/access-node/:nodeId',
      handler: 'dhcp-monitor.getDHCPLeasesFromAccessNode',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/dhcp-monitor/statistics',
      handler: 'dhcp-monitor.getDHCPLeasesStatistics',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};





