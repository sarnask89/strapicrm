'use strict';

/**
 * Service do monitorowania tabel ARP
 */

const mikrotikServices = require('../../mikrotik-device/services/mikrotik-services');

module.exports = {
  /**
   * Pobierz tabelę ARP z urządzenia MikroTik
   */
  async getARPTable(deviceId) {
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
    
    if (!device) {
      throw new Error(`MikroTik device ${deviceId} not found`);
    }

    try {
      const arpEntries = await mikrotikServices.listARP(device);
      
      return {
        success: true,
        deviceId,
        deviceType: 'mikrotik',
        timestamp: new Date().toISOString(),
        entries: arpEntries || [],
        count: arpEntries ? arpEntries.length : 0,
      };
    } catch (error) {
      strapi.log.error(`Error getting ARP table from MikroTik device ${deviceId}:`, error);
      throw error;
    }
  },

  /**
   * Pobierz tabele ARP z wielu urządzeń
   */
  async getARPTablesFromMultiple(deviceIds) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const result = await this.getARPTable(deviceId);
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          deviceId,
          deviceType: 'mikrotik',
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      success: true,
      totalDevices: deviceIds.length,
      results,
    };
  },

  /**
   * Monitoruj konkretny adres IP w tabelach ARP
   */
  async monitorIPAddress(deviceIds, ipAddress) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const arpTable = await this.getARPTable(deviceId);
        const foundEntry = arpTable.entries.find(entry => {
          const entryIP = entry.address || entry['ip-address'] || entry.ipAddress;
          return entryIP === ipAddress;
        });

        results.push({
          success: true,
          deviceId,
          ipAddress,
          found: !!foundEntry,
          entry: foundEntry || null,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        results.push({
          success: false,
          deviceId,
          ipAddress,
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      success: true,
      ipAddress,
      totalDevices: deviceIds.length,
      results,
    };
  },

  /**
   * Monitoruj konkretny adres MAC w tabelach ARP
   */
  async monitorMACAddress(deviceIds, macAddress) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const arpTable = await this.getARPTable(deviceId);
        const foundEntries = arpTable.entries.filter(entry => {
          const entryMAC = entry['mac-address'] || entry.macAddress || entry.mac;
          return entryMAC && entryMAC.toLowerCase() === macAddress.toLowerCase();
        });

        results.push({
          success: true,
          deviceId,
          macAddress,
          found: foundEntries.length > 0,
          entries: foundEntries,
          count: foundEntries.length,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        results.push({
          success: false,
          deviceId,
          macAddress,
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      success: true,
      macAddress,
      totalDevices: deviceIds.length,
      results,
    };
  },

  /**
   * Pobierz tabele ARP z urządzeń powiązanych z węzłem dostępowym
   */
  async getARPFromAccessNode(nodeId) {
    const node = await strapi.entityService.findOne('api::network-node.network-node', nodeId, {
      populate: ['devices', 'devices.mikrotikDevice', 'devices.dasanDevice'],
    });

    if (!node) {
      throw new Error(`Network node ${nodeId} not found`);
    }

    const deviceIds = [];
    const nodeDevices = node.devices || [];

    for (const device of nodeDevices) {
      if (device.mikrotikDevice) {
        deviceIds.push(device.mikrotikDevice.id);
      }
    }

    if (deviceIds.length === 0) {
      return {
        success: true,
        nodeId,
        nodeName: node.name,
        message: 'No MikroTik devices found for this node',
        results: [],
      };
    }

    const results = await this.getARPTablesFromMultiple(deviceIds);

    return {
      success: true,
      nodeId,
      nodeName: node.name,
      ...results,
    };
  },
};





