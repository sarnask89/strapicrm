'use strict';

/**
 * Custom routes for MikroTik Device API
 * 
 * Note: File renamed to 01-custom-mikrotik-device.js on VM
 * for earlier loading order (alphabetical loading)
 */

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
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/mikrotik-devices/:id/preview-dhcp-bindings',
      handler: 'mikrotik-device.previewDHCPBindings',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/mikrotik-devices/:id/dhcp-binding-status/:macAddress',
      handler: 'mikrotik-device.getDHCPBindingStatus',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'DELETE',
      path: '/mikrotik-devices/:id/dhcp-binding/:macAddress',
      handler: 'mikrotik-device.removeDHCPBinding',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/mikrotik-devices/sync-all-dhcp-bindings',
      handler: 'mikrotik-device.syncAllDHCPBindings',
      config: {
        policies: ['policies.is-authenticated'],
        middlewares: [],
      },
    },
  ],
};
