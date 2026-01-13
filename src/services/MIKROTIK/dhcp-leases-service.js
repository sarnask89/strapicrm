/**
 * MikroTik DHCP Leases Listing Service
 * 
 * This microservice connects to a MikroTik device and retrieves
 * all DHCP lease information including active, expired, and disabled leases.
 * 
 * Usage:
 *   const service = require('./dhcp-leases-service');
 *   const leases = await service.listDHCPLeases(deviceConfig);
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;

class DHCPLeasesService {
  /**
   * List all DHCP leases from a MikroTik device
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} deviceConfig.host - Device IP address
   * @param {string} deviceConfig.username - Username
   * @param {string} deviceConfig.password - Password
   * @param {number} deviceConfig.port - API port (default: 8728)
   * @param {string} deviceConfig.status - Optional: filter by status (bound, expired, disabled)
   * @param {string} deviceConfig.server - Optional: filter by DHCP server name
   * @returns {Promise<Object>} Object containing leases array and statistics
   */
  async listDHCPLeases(deviceConfig) {
    const connection = new RouterOSAPI({
      host: deviceConfig.host,
      user: deviceConfig.username,
      password: deviceConfig.password,
      port: deviceConfig.port || 8728,
      timeout: 30,
    });

    try {
      await connection.connect();

      // Build query parameters
      const queryParams = [
        '=.proplist=address,mac-address,client-id,host-name,server,status,expires-after,last-seen,active-address,active-mac-address,active-client-id,active-server,active-host-name,expires-after,last-seen,blocked,disabled,comment'
      ];

      // Add status filter if provided
      if (deviceConfig.status) {
        queryParams.push(`?status=${deviceConfig.status}`);
      }

      // Get DHCP leases
      const leases = await connection.write('/ip/dhcp-server/lease/print', queryParams);

      // Filter by server if provided
      let filteredLeases = leases;
      if (deviceConfig.server) {
        filteredLeases = leases.filter(l => l.server === deviceConfig.server);
      }

      // Process and enrich lease data
      const processedLeases = filteredLeases.map(lease => {
        return {
          address: lease.address,
          macAddress: lease['mac-address'],
          clientId: lease['client-id'],
          hostName: lease['host-name'] || 'Unknown',
          server: lease.server,
          status: lease.status,
          expiresAfter: lease['expires-after'],
          lastSeen: lease['last-seen'],
          activeAddress: lease['active-address'],
          activeMacAddress: lease['active-mac-address'],
          activeClientId: lease['active-client-id'],
          activeServer: lease['active-server'],
          activeHostName: lease['active-host-name'],
          blocked: lease.blocked === 'true',
          disabled: lease.disabled === 'true',
          comment: lease.comment || '',
          // Calculate if lease is expired
          isExpired: lease.status === 'expired',
          // Calculate time until expiration (if bound)
          timeUntilExpiration: lease.status === 'bound' && lease['expires-after'] 
            ? this.parseExpiresAfter(lease['expires-after'])
            : null
        };
      });

      // Calculate statistics
      const stats = {
        total: processedLeases.length,
        bound: processedLeases.filter(l => l.status === 'bound').length,
        expired: processedLeases.filter(l => l.status === 'expired').length,
        disabled: processedLeases.filter(l => l.disabled).length,
        blocked: processedLeases.filter(l => l.blocked).length,
        active: processedLeases.filter(l => l.status === 'bound' && !l.disabled).length
      };

      await connection.close();
      return {
        success: true,
        timestamp: new Date().toISOString(),
        statistics: stats,
        leases: processedLeases
      };
    } catch (error) {
      await connection.close();
      return {
        success: false,
        error: error.message,
        leases: [],
        statistics: null
      };
    }
  }

  /**
   * Get active (bound) DHCP leases only
   * 
   * @param {Object} deviceConfig - Device configuration
   * @returns {Promise<Object>} Object containing active leases
   */
  async getActiveLeases(deviceConfig) {
    return this.listDHCPLeases({
      ...deviceConfig,
      status: 'bound'
    });
  }

  /**
   * Get lease by MAC address
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} macAddress - MAC address
   * @returns {Promise<Object>} Lease information
   */
  async getLeaseByMac(deviceConfig, macAddress) {
    const result = await this.listDHCPLeases(deviceConfig);
    
    if (!result.success) {
      return result;
    }

    const lease = result.leases.find(l => 
      l.macAddress.toLowerCase() === macAddress.toLowerCase() ||
      l.activeMacAddress?.toLowerCase() === macAddress.toLowerCase()
    );

    return {
      success: true,
      found: !!lease,
      lease: lease || null
    };
  }

  /**
   * Get lease by IP address
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} ipAddress - IP address
   * @returns {Promise<Object>} Lease information
   */
  async getLeaseByIP(deviceConfig, ipAddress) {
    const result = await this.listDHCPLeases(deviceConfig);
    
    if (!result.success) {
      return result;
    }

    const lease = result.leases.find(l => 
      l.address === ipAddress ||
      l.activeAddress === ipAddress
    );

    return {
      success: true,
      found: !!lease,
      lease: lease || null
    };
  }

  /**
   * Parse expires-after string to seconds
   * 
   * @param {string} expiresAfter - Format: "1d2h3m4s" or "2h30m"
   * @returns {number} Seconds until expiration
   */
  parseExpiresAfter(expiresAfter) {
    if (!expiresAfter) return null;

    let totalSeconds = 0;
    const patterns = {
      days: /(\d+)d/,
      hours: /(\d+)h/,
      minutes: /(\d+)m/,
      seconds: /(\d+)s/
    };

    const days = expiresAfter.match(patterns.days);
    if (days) totalSeconds += parseInt(days[1]) * 86400;

    const hours = expiresAfter.match(patterns.hours);
    if (hours) totalSeconds += parseInt(hours[1]) * 3600;

    const minutes = expiresAfter.match(patterns.minutes);
    if (minutes) totalSeconds += parseInt(minutes[1]) * 60;

    const seconds = expiresAfter.match(patterns.seconds);
    if (seconds) totalSeconds += parseInt(seconds[1]);

    return totalSeconds;
  }
}

// Export singleton instance
const service = new DHCPLeasesService();

module.exports = service;
module.exports.DHCPLeasesService = DHCPLeasesService;

