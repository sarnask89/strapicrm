'use strict';

/**
 * Service do gromadzenia tabel hostów z urządzeń MikroTik i DASAN
 */

const mikrotikServices = require('../../mikrotik-device/services/mikrotik-services');
const dasanCli = require('../../dasan-device/services/dasan-cli');

module.exports = {
  /**
   * Zbierz dane z urządzenia MikroTik
   */
  async collectFromMikrotik(deviceId) {
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
    
    if (!device) {
      throw new Error(`MikroTik device ${deviceId} not found`);
    }

    const collectedAt = new Date();
    const entries = [];

    try {
      // 1. Bridge Hosts
      const bridgeHosts = await mikrotikServices.listBridgeHosts(device);
      for (const host of bridgeHosts || []) {
        entries.push({
          sourceDeviceId: deviceId,
          sourceDeviceType: 'mikrotik',
          sourceTableType: 'bridge-hosts',
          macAddress: host['.id'] || host.macAddress || null,
          ipAddress: host.address || null,
          hostname: host.hostname || null,
          interface: host.interface || null,
          status: host.status || 'active',
          lastSeen: host['last-seen'] ? new Date(host['last-seen']) : collectedAt,
          collectedAt,
          rawData: host,
        });
      }

      // 2. DHCP Leases
      const dhcpLeases = await mikrotikServices.listDHCPLeases(device);
      for (const lease of dhcpLeases || []) {
        entries.push({
          sourceDeviceId: deviceId,
          sourceDeviceType: 'mikrotik',
          sourceTableType: 'dhcp-leases',
          macAddress: lease['mac-address'] || lease.macAddress || null,
          ipAddress: lease.address || lease['ip-address'] || null,
          hostname: lease.hostname || lease['host-name'] || null,
          interface: lease.interface || null,
          status: lease.status || lease.state || 'active',
          lastSeen: lease['last-seen'] ? new Date(lease['last-seen']) : collectedAt,
          collectedAt,
          rawData: lease,
        });
      }

      // 3. ARP Table
      const arpEntries = await mikrotikServices.listARP(device);
      for (const arp of arpEntries || []) {
        entries.push({
          sourceDeviceId: deviceId,
          sourceDeviceType: 'mikrotik',
          sourceTableType: 'arp',
          macAddress: arp['mac-address'] || arp.macAddress || null,
          ipAddress: arp.address || arp['ip-address'] || null,
          hostname: arp.hostname || null,
          interface: arp.interface || null,
          status: arp.status || 'active',
          lastSeen: collectedAt,
          collectedAt,
          rawData: arp,
        });
      }

      // Zapisz wszystkie wpisy do bazy
      const savedEntries = [];
      for (const entry of entries) {
        const saved = await strapi.entityService.create('api::host-table-entry.host-table-entry', {
          data: entry,
        });
        savedEntries.push(saved);
      }

      // Aktualizuj lastChecked na urządzeniu
      await strapi.entityService.update('api::mikrotik-device.mikrotik-device', deviceId, {
        data: { lastChecked: collectedAt },
      });

      return {
        success: true,
        deviceId,
        deviceType: 'mikrotik',
        entriesCollected: savedEntries.length,
        entries: savedEntries,
      };
    } catch (error) {
      strapi.log.error(`Error collecting from MikroTik device ${deviceId}:`, error);
      throw error;
    }
  },

  /**
   * Zbierz dane z urządzenia DASAN
   */
  async collectFromDasan(deviceId) {
    const device = await strapi.entityService.findOne('api::dasan-device.dasan-device', deviceId);
    
    if (!device) {
      throw new Error(`DASAN device ${deviceId} not found`);
    }

    const collectedAt = new Date();
    const entries = [];

    try {
      // TODO: Zaimplementować zbieranie z DASAN
      // Wymaga określenia komend CLI do pobrania tabel hostów
      // Prawdopodobnie: show mac address-table, show arp, etc.
      
      // Przykładowa struktura:
      // const cli = new (require('../../dasan-device/services/dasan-cli-class'));
      // await cli.connect();
      // const result = await cli.executeCommand('show mac address-table');
      // await cli.disconnect();
      
      // Parsowanie wyniku i tworzenie wpisów...

      // Placeholder - do implementacji
      strapi.log.warn(`DASAN collection not yet implemented for device ${deviceId}`);

      // Aktualizuj lastChecked na urządzeniu
      await strapi.entityService.update('api::dasan-device.dasan-device', deviceId, {
        data: { lastChecked: collectedAt },
      });

      return {
        success: true,
        deviceId,
        deviceType: 'dasan',
        entriesCollected: 0,
        entries: [],
        message: 'DASAN collection not yet implemented',
      };
    } catch (error) {
      strapi.log.error(`Error collecting from DASAN device ${deviceId}:`, error);
      throw error;
    }
  },

  /**
   * Zbierz dane ze wszystkich urządzeń
   */
  async collectAll() {
    const results = [];

    // MikroTik devices
    const mikrotikDevices = await strapi.entityService.findMany('api::mikrotik-device.mikrotik-device', {
      filters: { status: { $ne: 'offline' } },
    });

    for (const device of mikrotikDevices || []) {
      try {
        const result = await this.collectFromMikrotik(device.id);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          deviceId: device.id,
          deviceType: 'mikrotik',
          error: error.message,
        });
      }
    }

    // DASAN devices
    const dasanDevices = await strapi.entityService.findMany('api::dasan-device.dasan-device', {
      filters: { status: { $ne: 'offline' } },
    });

    for (const device of dasanDevices || []) {
      try {
        const result = await this.collectFromDasan(device.id);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          deviceId: device.id,
          deviceType: 'dasan',
          error: error.message,
        });
      }
    }

    return {
      success: true,
      totalDevices: mikrotikDevices.length + dasanDevices.length,
      results,
    };
  },

  /**
   * Pobierz hosty dla klienta (poprzez urządzenia klienta)
   */
  async getHostsForCustomer(customerId) {
    // Pobierz urządzenia klienta
    const customerDevices = await strapi.entityService.findMany('api::device.device', {
      filters: { customer: { id: { $eq: customerId } } },
      populate: ['mikrotikDevice', 'dasanDevice'],
    });

    const deviceIds = [];
    for (const dev of customerDevices || []) {
      if (dev.mikrotikDevice) {
        deviceIds.push({ mikrotikDevice: dev.mikrotikDevice.id });
      }
      if (dev.dasanDevice) {
        deviceIds.push({ dasanDevice: dev.dasanDevice.id });
      }
    }

    if (deviceIds.length === 0) {
      return [];
    }

    // Pobierz najnowsze wpisy dla tych urządzeń
    const filters = {
      $or: deviceIds,
    };

    const entries = await strapi.entityService.findMany('api::host-table-entry.host-table-entry', {
      filters,
      populate: ['mikrotikDevice', 'dasanDevice', 'device'],
      sort: { collectedAt: 'desc' },
    });

    return entries;
  },

  /**
   * Pobierz historię hosta (wszystkie wpisy dla danego MAC/IP)
   * @param {string} macAddress - Adres MAC hosta
   * @param {string} ipAddress - Adres IP hosta (opcjonalny)
   * @param {Object} options - Opcje filtrowania
   * @param {Date} options.startDate - Data początkowa
   * @param {Date} options.endDate - Data końcowa
   * @param {number} options.limit - Limit wyników
   * @returns {Promise<Array>} Historia wpisów posortowana po lastSeen (najnowsze pierwsze)
   */
  async getHostHistory(macAddress, ipAddress = null, options = {}) {
    const { startDate, endDate, limit = 100 } = options;

    const filters = {};

    if (macAddress) {
      filters.macAddress = macAddress;
    }

    if (ipAddress) {
      filters.ipAddress = ipAddress;
    }

    if (!macAddress && !ipAddress) {
      throw new Error('macAddress or ipAddress is required');
    }

    if (startDate || endDate) {
      filters.collectedAt = {};
      if (startDate) {
        filters.collectedAt.$gte = startDate;
      }
      if (endDate) {
        filters.collectedAt.$lte = endDate;
      }
    }

    const entries = await strapi.entityService.findMany('api::host-table-entry.host-table-entry', {
      filters,
      sort: { lastSeen: 'DESC' },
      limit,
      populate: ['device'],
    });

    return entries.map(entry => ({
      id: entry.id,
      macAddress: entry.macAddress,
      ipAddress: entry.ipAddress,
      hostname: entry.hostname,
      interface: entry.interface,
      status: entry.status,
      lastSeen: entry.lastSeen,
      collectedAt: entry.collectedAt,
      sourceDeviceId: entry.sourceDeviceId,
      sourceDeviceType: entry.sourceDeviceType,
      sourceTableType: entry.sourceTableType,
      device: entry.device,
    }));
  },

  /**
   * Pobierz hosty dla urządzenia źródłowego (mikrotik/dasan)
   */
  async getHostsForSourceDevice(deviceId, deviceType) {
    const filters = {
      sourceDeviceId: deviceId,
      sourceDeviceType: deviceType,
    };

    const entries = await strapi.entityService.findMany('api::host-table-entry.host-table-entry', {
      filters,
      populate: ['mikrotikDevice', 'dasanDevice', 'device'],
      sort: { collectedAt: 'desc' },
    });

    return entries;
  },

  /**
   * Pobierz liczbę hostów na węzłach dostępowych
   */
  async getHostCountsByNode() {
    // Pobierz węzły dostępowe (network nodes)
    const nodes = await strapi.entityService.findMany('api::network-node.network-node', {
      populate: ['devices', 'devices.mikrotikDevice', 'devices.dasanDevice'],
    });

    const nodeCounts = [];

    for (const node of nodes || []) {
      // Znajdź urządzenia powiązane z węzłem
      const nodeDevices = node.devices || [];
      
      // Zbierz wszystkie ID urządzeń źródłowych (mikrotik/dasan)
      const sourceDeviceIds = [];
      for (const device of nodeDevices) {
        if (device.mikrotikDevice) {
          sourceDeviceIds.push({ deviceId: device.mikrotikDevice.id, deviceType: 'mikrotik' });
        }
        if (device.dasanDevice) {
          sourceDeviceIds.push({ deviceId: device.dasanDevice.id, deviceType: 'dasan' });
        }
      }

      if (sourceDeviceIds.length === 0) {
        // Brak urządzeń powiązanych z węzłem
        nodeCounts.push({
          nodeId: node.id,
          nodeName: node.name || `Node ${node.id}`,
          hostCount: 0,
          lastCollected: null,
        });
        continue;
      }

      // Pobierz najnowsze wpisy dla tych urządzeń (z ostatnich 24h)
      const oneDayAgo = new Date();
      oneDayAgo.setHours(oneDayAgo.getHours() - 24);

      const filters = {
        $or: sourceDeviceIds.map(({ deviceId, deviceType }) => ({
          sourceDeviceId: deviceId,
          sourceDeviceType: deviceType,
        })),
        collectedAt: { $gte: oneDayAgo.toISOString() },
      };

      const entries = await strapi.entityService.findMany('api::host-table-entry.host-table-entry', {
        filters,
      });

      // Agregacja - unikalne hosty (po MAC lub IP)
      const uniqueHosts = new Set();
      let latestCollected = null;
      
      for (const entry of entries || []) {
        const key = entry.macAddress || entry.ipAddress;
        if (key) {
          uniqueHosts.add(key);
        }
        if (entry.collectedAt) {
          const collectedDate = new Date(entry.collectedAt);
          if (!latestCollected || collectedDate > latestCollected) {
            latestCollected = collectedDate;
          }
        }
      }

      nodeCounts.push({
        nodeId: node.id,
        nodeName: node.name || `Node ${node.id}`,
        hostCount: uniqueHosts.size,
        lastCollected: latestCollected ? latestCollected.toISOString() : null,
        sourceDevicesCount: sourceDeviceIds.length,
      });
    }

    return nodeCounts;
  },

  /**
   * Zbierz dane z urządzeń powiązanych z węzłami dostępowymi
   */
  async collectFromAccessNodes() {
    const nodes = await strapi.entityService.findMany('api::network-node.network-node', {
      populate: ['devices', 'devices.mikrotikDevice', 'devices.dasanDevice'],
    });

    const results = [];
    const processedDevices = new Set(); // Aby uniknąć duplikatów

    for (const node of nodes || []) {
      const nodeDevices = node.devices || [];

      for (const device of nodeDevices) {
        if (device.mikrotikDevice) {
          const deviceId = device.mikrotikDevice.id;
          const deviceKey = `mikrotik-${deviceId}`;
          
          if (processedDevices.has(deviceKey)) continue;
          processedDevices.add(deviceKey);

          try {
            const result = await this.collectFromMikrotik(deviceId);
            results.push({
              nodeId: node.id,
              nodeName: node.name || `Node ${node.id}`,
              ...result,
            });
          } catch (error) {
            results.push({
              nodeId: node.id,
              nodeName: node.name || `Node ${node.id}`,
              success: false,
              deviceId,
              deviceType: 'mikrotik',
              error: error.message,
            });
          }
        } else if (device.dasanDevice) {
          const deviceId = device.dasanDevice.id;
          const deviceKey = `dasan-${deviceId}`;
          
          if (processedDevices.has(deviceKey)) continue;
          processedDevices.add(deviceKey);

          try {
            const result = await this.collectFromDasan(deviceId);
            results.push({
              nodeId: node.id,
              nodeName: node.name || `Node ${node.id}`,
              ...result,
            });
          } catch (error) {
            results.push({
              nodeId: node.id,
              nodeName: node.name || `Node ${node.id}`,
              success: false,
              deviceId,
              deviceType: 'dasan',
              error: error.message,
            });
          }
        }
      }
    }

    return {
      success: true,
      nodesProcessed: nodes.length,
      devicesProcessed: processedDevices.size,
      results,
    };
  },
};

