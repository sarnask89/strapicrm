'use strict';

/**
 * DHCP Binding Routes
 * 
 * Custom routes for DHCP lease binding operations
 */

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/dhcp-binding/sync/:mikrotikDeviceId',
      handler: 'dhcp-binding.syncDevice',
      config: {
        policies: [],
        middlewares: [],
        description: 'Sync DHCP leases for a specific MikroTik device',
        tag: {
          plugin: 'dhcp-binding',
          name: 'DHCP Binding'
        }
      }
    },
    {
      method: 'POST',
      path: '/dhcp-binding/sync-all',
      handler: 'dhcp-binding.syncAll',
      config: {
        policies: [],
        middlewares: [],
        description: 'Sync DHCP leases for all MikroTik devices',
        tag: {
          plugin: 'dhcp-binding',
          name: 'DHCP Binding'
        }
      }
    },
    {
      method: 'GET',
      path: '/dhcp-binding/status/:mikrotikDeviceId/:macAddress',
      handler: 'dhcp-binding.getStatus',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get binding status for a MAC address',
        tag: {
          plugin: 'dhcp-binding',
          name: 'DHCP Binding'
        }
      }
    },
    {
      method: 'DELETE',
      path: '/dhcp-binding/remove/:mikrotikDeviceId/:macAddress',
      handler: 'dhcp-binding.removeBinding',
      config: {
        policies: [],
        middlewares: [],
        description: 'Remove binding from a MAC address',
        tag: {
          plugin: 'dhcp-binding',
          name: 'DHCP Binding'
        }
      }
    },
    {
      method: 'POST',
      path: '/dhcp-binding/preview/:mikrotikDeviceId',
      handler: 'dhcp-binding.previewSync',
      config: {
        policies: [],
        middlewares: [],
        description: 'Preview sync without making changes (dry run)',
        tag: {
          plugin: 'dhcp-binding',
          name: 'DHCP Binding'
        }
      }
    }
  ]
};





