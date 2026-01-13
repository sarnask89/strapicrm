const { RouterOSAPI } = require('routeros-api');

function getConnParams(device: any) {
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

async function withApi<T>(device: any, fn: (api: any) => Promise<T>): Promise<T> {
  const params = getConnParams(device);
  const conn = new RouterOSAPI(params);
  await conn.connect();
  try {
    return await fn(conn);
  } finally {
    try { conn.close(); } catch (_) {}
  }
}

export default {
  async listBridgeHosts(device: any) {
    return withApi(device, async (api: any) => {
      const res = await api.write('/interface/bridge/host/print');
      return res || [];
    });
  },

  async listDHCPLeases(device: any, filters: { status?: string; server?: string } = {}) {
    return withApi(device, async (api: any) => {
      const args: string[] = [];
      if (filters.status) args.push(`?status=${filters.status}`);
      if (filters.server) args.push(`?server=${filters.server}`);
      const res = await api.write('/ip/dhcp-server/lease/print', args);
      return res || [];
    });
  },

  async ping(device: any, target: string, options: { count?: number; interval?: number; size?: number } = {}) {
    if (!target) throw new Error('Brak adresu docelowego do ping');
    const count = options.count || 3;
    const size = options.size || 64;
    const interval = options.interval || 1;
    return withApi(device, async (api: any) => {
      const res = await api.write('/ping', [
        `=address=${target}`,
        `=count=${count}`,
        `=size=${size}`,
        `=interval=${interval}`,
      ]);
      return res || [];
    });
  },

  async arpPing(device: any, target: string, options: { count?: number; interface?: string } = {}) {
    if (!target) throw new Error('Brak adresu docelowego');
    const count = options.count || 3;
    const iface = options.interface;
    return withApi(device, async (api: any) => {
      const args = [
        `=address=${target}`,
        `=count=${count}`,
        '=arp-ping=yes',
      ];
      if (iface) args.push(`=interface=${iface}`);
      const res = await api.write('/ping', args);
      return res || [];
    });
  }
};

