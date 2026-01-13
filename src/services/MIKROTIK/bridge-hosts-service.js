/**
 * MikroTik Bridge Hosts Listing Service
 * 
 * This microservice connects to a MikroTik device and retrieves
 * a list of all hosts connected to bridge interfaces.
 * 
 * Usage:
 *   const service = require('./bridge-hosts-service');
 *   const hosts = await service.listBridgeHosts(deviceConfig);
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;

class BridgeHostsService {
  /**
   * List all bridge hosts from a MikroTik device
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} deviceConfig.host - Device IP address
   * @param {string} deviceConfig.username - Username
   * @param {string} deviceConfig.password - Password
   * @param {number} deviceConfig.port - API port (default: 8728)
   * @param {string} deviceConfig.bridgeName - Optional: specific bridge name
   * @returns {Promise<Array>} Array of bridge host objects
   */
  async listBridgeHosts(deviceConfig) {
    const connection = new RouterOSAPI({
      host: deviceConfig.host,
      user: deviceConfig.username,
      password: deviceConfig.password,
      port: deviceConfig.port || 8728,
      timeout: 30,
    });

    try {
      await connection.connect();

      // Get bridge information
      const bridges = await connection.write('/interface/bridge/print', []);
      
      // If specific bridge requested, filter
      let targetBridges = bridges;
      if (deviceConfig.bridgeName) {
        targetBridges = bridges.filter(b => b.name === deviceConfig.bridgeName);
      }

      const allHosts = [];

      // Get hosts for each bridge
      for (const bridge of targetBridges) {
        // Get bridge hosts (MAC addresses on bridge)
        const bridgeHosts = await connection.write('/interface/bridge/host/print', [
          '=.proplist=bridge,mac-address,interface,on-interface,age,invalid,disabled,local,external'
        ]);

        // Filter by bridge if needed
        const bridgeHostsFiltered = bridgeHosts.filter(h => h.bridge === bridge.name);

        // Get additional information for each host
        for (const host of bridgeHostsFiltered) {
          // Get IP address from ARP table
          const arpEntries = await connection.write('/ip/arp/print', [
            `?mac-address=${host['mac-address']}`
          ]);

          // Get DHCP lease information
          const dhcpLeases = await connection.write('/ip/dhcp-server/lease/print', [
            `?mac-address=${host['mac-address']}`
          ]);

          const hostInfo = {
            bridge: bridge.name,
            macAddress: host['mac-address'],
            interface: host.interface,
            onInterface: host['on-interface'],
            age: host.age,
            invalid: host.invalid === 'true',
            disabled: host.disabled === 'true',
            local: host.local === 'true',
            external: host.external === 'true',
            ipAddress: arpEntries.length > 0 ? arpEntries[0].address : null,
            dhcpLease: dhcpLeases.length > 0 ? {
              address: dhcpLeases[0].address,
              hostName: dhcpLeases[0]['host-name'],
              status: dhcpLeases[0].status,
              expiresAfter: dhcpLeases[0]['expires-after'],
              lastSeen: dhcpLeases[0]['last-seen']
            } : null
          };

          allHosts.push(hostInfo);
        }
      }

      await connection.close();
      return {
        success: true,
        timestamp: new Date().toISOString(),
        bridgeCount: targetBridges.length,
        hostCount: allHosts.length,
        hosts: allHosts
      };
    } catch (error) {
      await connection.close();
      return {
        success: false,
        error: error.message,
        hosts: []
      };
    }
  }

  /**
   * Get bridge hosts for a specific bridge
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} bridgeName - Bridge name
   * @returns {Promise<Array>} Array of bridge host objects
   */
  async getBridgeHosts(deviceConfig, bridgeName) {
    return this.listBridgeHosts({
      ...deviceConfig,
      bridgeName: bridgeName
    });
  }

  /**
   * Get host information by MAC address
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} macAddress - MAC address
   * @returns {Promise<Object>} Host information object
   */
  async getHostByMac(deviceConfig, macAddress) {
    const result = await this.listBridgeHosts(deviceConfig);
    
    if (!result.success) {
      return result;
    }

    const host = result.hosts.find(h => 
      h.macAddress.toLowerCase() === macAddress.toLowerCase()
    );

    return {
      success: true,
      found: !!host,
      host: host || null
    };
  }
}

// Export singleton instance
const service = new BridgeHostsService();

module.exports = service;
module.exports.BridgeHostsService = BridgeHostsService;

