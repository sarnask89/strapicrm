/**
 * MikroTik ARP Ping Service
 * 
 * This microservice executes ARP ping commands on MikroTik devices
 * to test layer 2 connectivity and resolve MAC addresses.
 * 
 * Usage:
 *   const service = require('./arp-ping-service');
 *   const result = await service.arpPing(deviceConfig, target, options);
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;

class ARPPingService {
  /**
   * Execute ARP ping command on MikroTik device
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} deviceConfig.host - Device IP address
   * @param {string} deviceConfig.username - Username
   * @param {string} deviceConfig.password - Password
   * @param {number} deviceConfig.port - API port (default: 8728)
   * @param {string} target - Target IP address or MAC address
   * @param {Object} options - ARP ping options
   * @param {string} options.interface - Interface name (required for ARP ping)
   * @param {number} options.count - Number of packets (default: 4)
   * @param {number} options.interval - Interval between packets in ms (default: 1000)
   * @param {number} options.timeout - Timeout in seconds (default: 5)
   * @param {string} options.srcAddress - Source IP address (optional)
   * @returns {Promise<Object>} ARP ping result
   */
  async arpPing(deviceConfig, target, options = {}) {
    const connection = new RouterOSAPI({
      host: deviceConfig.host,
      user: deviceConfig.username,
      password: deviceConfig.password,
      port: deviceConfig.port || 8728,
      timeout: 30,
    });

    try {
      await connection.connect();

      // Validate interface is provided
      if (!options.interface) {
        // Try to auto-detect interface if target is IP
        if (this.isIPAddress(target)) {
          const interfaces = await connection.write('/interface/print', []);
          // Use first active ethernet interface as default
          const activeInterface = interfaces.find(i => 
            i.type === 'ether' && i.running === 'true'
          );
          
          if (activeInterface) {
            options.interface = activeInterface.name;
          } else {
            throw new Error('Interface is required for ARP ping and no active interface found');
          }
        } else {
          throw new Error('Interface is required for ARP ping');
        }
      }

      // Build ARP ping parameters
      const arpPingParams = [
        `interface=${options.interface}`,
        `count=${options.count || 4}`,
        `interval=${options.interval || 1000}ms`,
        `timeout=${options.timeout || 5}s`
      ];

      // Determine if target is IP or MAC
      if (this.isIPAddress(target)) {
        arpPingParams.push(`address=${target}`);
      } else if (this.isMACAddress(target)) {
        arpPingParams.push(`mac-address=${target}`);
      } else {
        throw new Error('Target must be either IP address or MAC address');
      }

      if (options.srcAddress) {
        arpPingParams.push(`src-address=${options.srcAddress}`);
      }

      // Execute ARP ping command
      const arpPingResult = await connection.write('/ping', arpPingParams);

      // Parse results
      const parsedResult = this.parseARPPingResult(arpPingResult, target, options.interface);

      await connection.close();
      return {
        success: true,
        timestamp: new Date().toISOString(),
        target: target,
        interface: options.interface,
        options: options,
        ...parsedResult
      };
    } catch (error) {
      await connection.close();
      return {
        success: false,
        error: error.message,
        target: target,
        interface: options.interface,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Parse ARP ping result from RouterOS API
   * 
   * @param {Array} arpPingResult - Raw ARP ping result from API
   * @param {string} target - Target address
   * @param {string} interface - Interface name
   * @returns {Object} Parsed ARP ping statistics
   */
  parseARPPingResult(arpPingResult, target, iface) {
    if (!arpPingResult || arpPingResult.length === 0) {
      return {
        sent: 0,
        received: 0,
        lost: 0,
        lossPercent: 100,
        minTime: null,
        maxTime: null,
        avgTime: null,
        macAddress: null,
        ipAddress: null,
        packets: []
      };
    }

    const packets = [];
    let sent = 0;
    let received = 0;
    let totalTime = 0;
    let minTime = null;
    let maxTime = null;
    let resolvedMAC = null;
    let resolvedIP = null;

    for (const packet of arpPingResult) {
      sent++;
      
      if (packet.status === 'ok' || packet['time'] !== undefined) {
        received++;
        const time = parseFloat(packet['time'] || 0);
        totalTime += time;
        
        if (minTime === null || time < minTime) minTime = time;
        if (maxTime === null || time > maxTime) maxTime = time;

        // Extract resolved addresses
        if (packet['mac-address']) {
          resolvedMAC = packet['mac-address'];
        }
        if (packet.address) {
          resolvedIP = packet.address;
        }

        packets.push({
          sequence: sent,
          time: time,
          macAddress: packet['mac-address'] || null,
          ipAddress: packet.address || null,
          status: 'ok'
        });
      } else {
        packets.push({
          sequence: sent,
          time: null,
          status: 'timeout'
        });
      }
    }

    const lost = sent - received;
    const lossPercent = sent > 0 ? (lost / sent) * 100 : 0;
    const avgTime = received > 0 ? totalTime / received : null;

    return {
      sent: sent,
      received: received,
      lost: lost,
      lossPercent: parseFloat(lossPercent.toFixed(2)),
      minTime: minTime,
      maxTime: maxTime,
      avgTime: avgTime ? parseFloat(avgTime.toFixed(2)) : null,
      macAddress: resolvedMAC || (this.isMACAddress(target) ? target : null),
      ipAddress: resolvedIP || (this.isIPAddress(target) ? target : null),
      packets: packets,
      target: target,
      interface: iface
    };
  }

  /**
   * ARP ping by MAC address to resolve IP
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} macAddress - MAC address
   * @param {string} interface - Interface name
   * @param {Object} options - ARP ping options
   * @returns {Promise<Object>} ARP ping result with resolved IP
   */
  async arpPingByMAC(deviceConfig, macAddress, iface, options = {}) {
    return this.arpPing(deviceConfig, macAddress, {
      ...options,
      interface: iface
    });
  }

  /**
   * ARP ping by IP address to resolve MAC
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} ipAddress - IP address
   * @param {string} interface - Interface name
   * @param {Object} options - ARP ping options
   * @returns {Promise<Object>} ARP ping result with resolved MAC
   */
  async arpPingByIP(deviceConfig, ipAddress, iface, options = {}) {
    return this.arpPing(deviceConfig, ipAddress, {
      ...options,
      interface: iface
    });
  }

  /**
   * ARP ping multiple targets
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {Array} targets - Array of target IP or MAC addresses
   * @param {string} interface - Interface name
   * @param {Object} options - ARP ping options
   * @returns {Promise<Object>} Results for all targets
   */
  async arpPingMultiple(deviceConfig, targets, iface, options = {}) {
    const results = [];

    for (const target of targets) {
      const result = await this.arpPing(deviceConfig, target, {
        ...options,
        interface: iface
      });
      results.push(result);
      
      // Small delay between pings
      if (targets.indexOf(target) < targets.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return {
      success: true,
      timestamp: new Date().toISOString(),
      interface: iface,
      totalTargets: targets.length,
      results: results,
      summary: {
        successful: results.filter(r => r.success && r.received > 0).length,
        failed: results.filter(r => !r.success || r.received === 0).length,
        resolvedMACs: results.filter(r => r.macAddress).length,
        resolvedIPs: results.filter(r => r.ipAddress).length
      }
    };
  }

  /**
   * Check if string is IP address
   * 
   * @param {string} str - String to check
   * @returns {boolean} True if IP address
   */
  isIPAddress(str) {
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(str)) return false;
    
    const parts = str.split('.');
    return parts.every(part => {
      const num = parseInt(part, 10);
      return num >= 0 && num <= 255;
    });
  }

  /**
   * Check if string is MAC address
   * 
   * @param {string} str - String to check
   * @returns {boolean} True if MAC address
   */
  isMACAddress(str) {
    const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
    return macRegex.test(str);
  }
}

// Export singleton instance
const service = new ARPPingService();

module.exports = service;
module.exports.ARPPingService = ARPPingService;

