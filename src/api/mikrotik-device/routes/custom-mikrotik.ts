export default {
  routes: [
    {
      method: 'POST' as const,
      path: '/mikrotik-devices/:id/ping',
      handler: 'mikrotik-device.ping',
      config: { auth: false, policies: [], middlewares: [] },
    },
    {
      method: 'POST' as const,
      path: '/mikrotik-devices/:id/arp-ping',
      handler: 'mikrotik-device.arpPing',
      config: { auth: false, policies: [], middlewares: [] },
    },
    {
      method: 'GET' as const,
      path: '/mikrotik-devices/:id/bridge-hosts',
      handler: 'mikrotik-device.listBridgeHosts',
      config: { auth: false, policies: [], middlewares: [] },
    },
    {
      method: 'GET' as const,
      path: '/mikrotik-devices/:id/dhcp-leases',
      handler: 'mikrotik-device.listDHCPLeases',
      config: { auth: false, policies: [], middlewares: [] },
    },
  ],
};

