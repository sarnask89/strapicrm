'use strict';

/**
 * Service do monitorowania DHCP leases
 */

const mikrotikServices = require('../../mikrotik-device/services/mikrotik-services');

module.exports = {
  /**
   * Pobierz DHCP leases z urządzenia MikroTik
   */
  async getDHCPLeases(deviceId, filters = {}) {
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', deviceId);
    
    if (!device) {
      throw new Error(`MikroTik device ${deviceId} not found`);
    }

    try {
      const leases = await mikrotikServices.listDHCPLeases(device, filters);
      
      return {
        success: true,
        deviceId,
        deviceType: 'mikrotik',
        timestamp: new Date().toISOString(),
        filters,
        leases: leases || [],
        count: leases ? leases.length : 0,
      };
    } catch (error) {
      strapi.log.error(`Error getting DHCP leases from MikroTik device ${deviceId}:`, error);
      throw error;
    }
  },

  /**
   * Pobierz DHCP leases z wielu urządzeń
   */
  async getDHCPLeasesFromMultiple(deviceIds, filters = {}) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const result = await this.getDHCPLeases(deviceId, filters);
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
      filters,
      results,
    };
  },

  /**
   * Monitoruj konkretny adres IP w DHCP leases
   */
  async monitorIPAddress(deviceIds, ipAddress) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const leases = await this.getDHCPLeases(deviceId);
        const foundLease = leases.leases.find(lease => {
          const leaseIP = lease.address || lease['ip-address'] || lease.ipAddress;
          return leaseIP === ipAddress;
        });

        results.push({
          success: true,
          deviceId,
          ipAddress,
          found: !!foundLease,
          lease: foundLease || null,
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
   * Monitoruj konkretny adres MAC w DHCP leases
   */
  async monitorMACAddress(deviceIds, macAddress) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const leases = await this.getDHCPLeases(deviceId);
        const foundLeases = leases.leases.filter(lease => {
          const leaseMAC = lease['mac-address'] || lease.macAddress || lease.mac;
          return leaseMAC && leaseMAC.toLowerCase() === macAddress.toLowerCase();
        });

        results.push({
          success: true,
          deviceId,
          macAddress,
          found: foundLeases.length > 0,
          leases: foundLeases,
          count: foundLeases.length,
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
   * Monitoruj leases według statusu (bound, expired, etc.)
   */
  async monitorByStatus(deviceIds, status) {
    const results = [];

    for (const deviceId of deviceIds) {
      try {
        const leases = await this.getDHCPLeases(deviceId, { status });
        results.push({
          success: true,
          deviceId,
          status,
          count: leases.count,
          leases: leases.leases,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        results.push({
          success: false,
          deviceId,
          status,
          error: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return {
      success: true,
      status,
      totalDevices: deviceIds.length,
      results,
    };
  },

  /**
   * Pobierz DHCP leases z urządzeń powiązanych z węzłem dostępowym
   */
  async getDHCPLeasesFromAccessNode(nodeId, filters = {}) {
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

    const results = await this.getDHCPLeasesFromMultiple(deviceIds, filters);

    return {
      success: true,
      nodeId,
      nodeName: node.name,
      ...results,
    };
  },

  /**
   * Statystyki DHCP leases (bound, expired, etc.)
   */
  async getDHCPLeasesStatistics(deviceId) {
    const leases = await this.getDHCPLeases(deviceId);

    const stats = {
      total: leases.count,
      byStatus: {},
      byServer: {},
      activeCount: 0,
      expiredCount: 0,
    };

    for (const lease of leases.leases) {
      const status = lease.status || lease.state || 'unknown';
      const server = lease.server || lease['dhcp-server'] || 'unknown';

      stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;
      stats.byServer[server] = (stats.byServer[server] || 0) + 1;

      if (status === 'bound' || status === 'active') {
        stats.activeCount++;
      } else if (status === 'expired') {
        stats.expiredCount++;
      }
    }

    return {
      success: true,
      deviceId,
      timestamp: new Date().toISOString(),
      statistics: stats,
    };
  },
};





