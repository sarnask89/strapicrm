'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/network-tools/ping',
      handler: 'network-tool.ping',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/network-tools/traceroute',
      handler: 'network-tool.traceroute',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/network-tools/dns-lookup',
      handler: 'network-tool.dnsLookup',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/network-tools/port-scan',
      handler: 'network-tool.portScan',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/network-tools/speed-test',
      handler: 'network-tool.speedTest',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};




