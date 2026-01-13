'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/mikrotik-devices/:id/bridge-hosts',
      handler: 'mikrotik-device.listBridgeHosts',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/mikrotik-devices/:id/dhcp-leases',
      handler: 'mikrotik-device.listDHCPLeases',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/mikrotik-devices/:id/dhcp-lease-print',
      handler: 'mikrotik-device.executeDHCPLeasePrint',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/mikrotik-devices/:id/ping',
      handler: 'mikrotik-device.ping',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/mikrotik-devices/:id/arp-ping',
      handler: 'mikrotik-device.arpPing',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/mikrotik-devices/:id/generate-radius-config',
      handler: 'mikrotik-device.generateRadiusConfig',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    // DHCP Lease Binding Routes
    {
      method: 'POST',
      path: '/mikrotik-devices/:id/sync-dhcp-bindings',
      handler: 'mikrotik-device.syncDHCPBindings',
      config: {
        policies: [],
        middlewares: [],
        description: 'Sync DHCP leases and add unique identifiers to comments',
      },
    },
    {
      method: 'POST',
      path: '/mikrotik-devices/:id/preview-dhcp-bindings',
      handler: 'mikrotik-device.previewDHCPBindings',
      config: {
        policies: [],
        middlewares: [],
        description: 'Preview DHCP binding sync (dry run)',
      },
    },
    {
      method: 'GET',
      path: '/mikrotik-devices/:id/dhcp-binding-status/:macAddress',
      handler: 'mikrotik-device.getDHCPBindingStatus',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get DHCP binding status for a MAC address',
      },
    },
    {
      method: 'DELETE',
      path: '/mikrotik-devices/:id/dhcp-binding/:macAddress',
      handler: 'mikrotik-device.removeDHCPBinding',
      config: {
        policies: [],
        middlewares: [],
        description: 'Remove DHCP binding from a MAC address',
      },
    },
    {
      method: 'POST',
      path: '/mikrotik-devices/sync-all-dhcp-bindings',
      handler: 'mikrotik-device.syncAllDHCPBindings',
      config: {
        policies: [],
        middlewares: [],
        description: 'Sync DHCP bindings for all MikroTik devices',
      },
    },
  ],
};
