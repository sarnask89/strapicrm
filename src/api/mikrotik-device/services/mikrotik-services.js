'use strict';

const RosApi = require('routeros-api');

function getConnParams(device) {
  if (!device) throw new Error('Brak urządzenia Mikrotik');
  const { ipAddress, username, password, apiPort = 8728 } = device;
  if (!ipAddress || !username || !password) {
    throw new Error('Niekompletne dane urządzenia (ip/username/password)');
  }
  return {
    host: ipAddress,
    user: username,
    password,
    port: apiPort,
    timeout: 8000,
  };
}

async function withApi(device, fn) {
  const params = getConnParams(device);
  const conn = new RosApi(params);
  const api = await conn.connect();
  try {
    return await fn(api);
  } finally {
    try { await api.close(); } catch (_) {}
  }
}

module.exports = {
  async listBridgeHosts(device) {
    return withApi(device, async (api) => {
      const res = await api.write('/interface/bridge/host/print');
      return res || [];
    });
  },

  async listDHCPLeases(device, filters = {}) {
    return withApi(device, async (api) => {
      const args = [];
      if (filters.status) args.push(`?status=${filters.status}`);
      if (filters.server) args.push(`?server=${filters.server}`);
      const res = await api.write('/ip/dhcp-server/lease/print', args);
      return res || [];
    });
  },

  async generateRadiusConfig() {
    return { success: false, message: 'RADIUS disabled' };
  },

  async ping(device, target, options = {}) {
    if (!target) throw new Error('Brak adresu docelowego do ping');
    const count = options.count || 3;
    const size = options.size || 64;
    const interval = options.interval || 1;
    return withApi(device, async (api) => {
      const res = await api.write('/ping', [
        `=address=${target}`,
        `=count=${count}`,
        `=size=${size}`,
        `=interval=${interval}`,
      ]);
      return res || [];
    });
  },

  async arpPing(device, target, options = {}) {
    if (!target) throw new Error('Brak adresu docelowego');
    const count = options.count || 3;
    const iface = options.interface;
    return withApi(device, async (api) => {
      const args = [
        `=address=${target}`,
        `=count=${count}`,
        '=arp-ping=yes',
      ];
      if (iface) args.push(`=interface=${iface}`);
      const res = await api.write('/ping', args);
      return res || [];
    });
  },

  async listARP(device) {
    return withApi(device, async (api) => {
      const res = await api.write('/ip/arp/print');
      return res || [];
    });
  }
};
