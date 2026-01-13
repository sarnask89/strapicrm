/**
 * MikroTik Remote Ping Service
 * 
 * This microservice executes ping commands on MikroTik devices
 * to test network connectivity to remote hosts.
 * 
 * Usage:
 *   const service = require('./ping-service');
 *   const result = await service.ping(deviceConfig, target, options);
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;

class PingService {
  /**
   * Execute ping command on MikroTik device
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} deviceConfig.host - Device IP address
   * @param {string} deviceConfig.username - Username
   * @param {string} deviceConfig.password - Password
   * @param {number} deviceConfig.port - API port (default: 8728)
   * @param {string} target - Target IP address or hostname
   * @param {Object} options - Ping options
   * @param {number} options.count - Number of packets (default: 4)
   * @param {number} options.interval - Interval between packets in ms (default: 1000)
   * @param {number} options.size - Packet size in bytes (default: 64)
   * @param {string} options.source - Source IP address (optional)
   * @param {number} options.timeout - Timeout in seconds (default: 5)
   * @returns {Promise<Object>} Ping result
   */
  async ping(deviceConfig, target, options = {}) {
    const connection = new RouterOSAPI({
      host: deviceConfig.host,
      user: deviceConfig.username,
      password: deviceConfig.password,
      port: deviceConfig.port || 8728,
      timeout: 30,
    });

    try {
      await connection.connect();

      // Build ping parameters
      const pingParams = [
        `=address=${target}`,
        `=count=${options.count || 4}`,
        `=interval=${options.interval || 1000}ms`,
        `=size=${options.size || 64}`
      ];

      // Note: RouterOS ping command doesn't have a timeout parameter in the same way
      // The connection timeout is handled by the API connection timeout setting
      if (options.source) {
        pingParams.push(`=src-address=${options.source}`);
      }

      // Execute ping command
      const pingResult = await connection.write('/ping', pingParams);

      // Parse results
      const parsedResult = this.parsePingResult(pingResult, target);

      await connection.close();
      return {
        success: true,
        timestamp: new Date().toISOString(),
        target: target,
        options: options,
        ...parsedResult
      };
    } catch (error) {
      await connection.close();
      return {
        success: false,
        error: error.message,
        target: target,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Parse ping result from RouterOS API
   * 
   * @param {Array} pingResult - Raw ping result from API
   * @param {string} target - Target address
   * @returns {Object} Parsed ping statistics
   */
  parsePingResult(pingResult, target) {
    if (!pingResult || pingResult.length === 0) {
      return {
        sent: 0,
        received: 0,
        lost: 0,
        lossPercent: 100,
        minTime: null,
        maxTime: null,
        avgTime: null,
        packets: []
      };
    }

    const packets = [];
    let sent = 0;
    let received = 0;
    let totalTime = 0;
    let minTime = null;
    let maxTime = null;

    for (const packet of pingResult) {
      sent++;
      
      if (packet.status === 'ok' || packet['time'] !== undefined) {
        received++;
        const time = parseFloat(packet['time'] || 0);
        totalTime += time;
        
        if (minTime === null || time < minTime) minTime = time;
        if (maxTime === null || time > maxTime) maxTime = time;

        packets.push({
          sequence: sent,
          time: time,
          ttl: packet.ttl || null,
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
      packets: packets,
      target: target
    };
  }

  /**
   * Ping multiple targets
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {Array} targets - Array of target IP addresses
   * @param {Object} options - Ping options
   * @returns {Promise<Object>} Results for all targets
   */
  async pingMultiple(deviceConfig, targets, options = {}) {
    const results = [];

    for (const target of targets) {
      const result = await this.ping(deviceConfig, target, options);
      results.push(result);
      
      // Small delay between pings
      if (targets.indexOf(target) < targets.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return {
      success: true,
      timestamp: new Date().toISOString(),
      totalTargets: targets.length,
      results: results,
      summary: {
        successful: results.filter(r => r.success && r.received > 0).length,
        failed: results.filter(r => !r.success || r.received === 0).length
      }
    };
  }

  /**
   * Continuous ping (until stopped)
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} target - Target IP address
   * @param {Object} options - Ping options
   * @param {Function} callback - Callback function for each ping result
   * @param {number} duration - Duration in seconds (optional)
   * @returns {Promise<Object>} Continuous ping result
   */
  async continuousPing(deviceConfig, target, options = {}, callback = null, duration = null) {
    const startTime = Date.now();
    const results = [];
    let iteration = 0;

    const pingInterval = setInterval(async () => {
      iteration++;
      const result = await this.ping(deviceConfig, target, {
        ...options,
        count: 1
      });

      results.push({
        iteration: iteration,
        timestamp: new Date().toISOString(),
        ...result
      });

      if (callback) {
        callback(result);
      }

      // Check duration limit
      if (duration && (Date.now() - startTime) >= duration * 1000) {
        clearInterval(pingInterval);
      }
    }, (options.interval || 1000));

    // If duration specified, stop after duration
    if (duration) {
      setTimeout(() => {
        clearInterval(pingInterval);
      }, duration * 1000);
    }

    return {
      success: true,
      target: target,
      startTime: new Date(startTime).toISOString(),
      results: results,
      stop: () => clearInterval(pingInterval)
    };
  }
}

// Export singleton instance
const service = new PingService();

module.exports = service;
module.exports.PingService = PingService;

