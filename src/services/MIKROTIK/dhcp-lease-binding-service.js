/**
 * MikroTik DHCP Lease Binding Service
 * 
 * This microservice connects to a MikroTik device and:
 * 1. Retrieves all DHCP leases
 * 2. Matches them with devices in the database by MAC address
 * 3. Adds unique identifiers to DHCP lease comments
 * 4. Updates device records with binding information
 * 
 * Usage:
 *   const service = require('./dhcp-lease-binding-service');
 *   const result = await service.syncDHCPLeases(deviceConfig, strapiInstance);
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;
const crypto = require('crypto');

class DHCPLeaseBindingService {
  /**
   * Generate a unique identifier for a device
   * Format: SNMS-{shortHash}-{timestamp}
   * 
   * @param {string} macAddress - MAC address of the device
   * @param {number} deviceId - Database device ID
   * @returns {string} Unique identifier
   */
  generateUniqueId(macAddress, deviceId) {
    const hash = crypto.createHash('md5')
      .update(`${macAddress}-${deviceId}-${Date.now()}`)
      .digest('hex')
      .substring(0, 8)
      .toUpperCase();
    return `SNMS-${hash}-${deviceId}`;
  }

  /**
   * Extract SNMS identifier from comment
   * 
   * @param {string} comment - DHCP lease comment
   * @returns {string|null} Extracted SNMS ID or null
   */
  extractSnmsId(comment) {
    if (!comment) return null;
    const match = comment.match(/SNMS-[A-F0-9]{8}-\d+/);
    return match ? match[0] : null;
  }

  /**
   * Extract device ID from SNMS identifier
   * 
   * @param {string} snmsId - SNMS identifier (format: SNMS-XXXXXXXX-123)
   * @returns {number|null} Device ID or null
   */
  extractDeviceIdFromSnmsId(snmsId) {
    if (!snmsId) return null;
    const match = snmsId.match(/SNMS-[A-F0-9]{8}-(\d+)/);
    return match ? parseInt(match[1], 10) : null;
  }

  /**
   * Create MikroTik API connection
   * 
   * @param {Object} deviceConfig - Device configuration
   * @returns {RouterOSAPI} Connection instance
   */
  _createConnection(deviceConfig) {
    return new RouterOSAPI({
      host: deviceConfig.host,
      user: deviceConfig.username,
      password: deviceConfig.password,
      port: deviceConfig.port || 8728,
      timeout: 30,
    });
  }

  /**
   * Get all DHCP leases from MikroTik
   * 
   * @param {RouterOSAPI} connection - Active connection
   * @returns {Promise<Array>} Array of leases
   */
  async _getDHCPLeases(connection) {
    const queryParams = [
      '=.proplist=.id,address,mac-address,client-id,host-name,server,status,comment,disabled'
    ];
    return await connection.write('/ip/dhcp-server/lease/print', queryParams);
  }

  /**
   * Update DHCP lease comment on MikroTik
   * 
   * @param {RouterOSAPI} connection - Active connection
   * @param {string} leaseId - MikroTik lease .id
   * @param {string} comment - New comment
   * @returns {Promise<Object>} Result
   */
  async _updateLeaseComment(connection, leaseId, comment) {
    return await connection.write('/ip/dhcp-server/lease/set', [
      `=.id=${leaseId}`,
      `=comment=${comment}`
    ]);
  }

  /**
   * Sync DHCP leases with database devices
   * 
   * @param {Object} deviceConfig - MikroTik device configuration
   * @param {string} deviceConfig.host - Device IP address
   * @param {string} deviceConfig.username - Username
   * @param {string} deviceConfig.password - Password
   * @param {number} deviceConfig.port - API port (default: 8728)
   * @param {Object} strapi - Strapi instance
   * @param {Object} options - Sync options
   * @param {boolean} options.dryRun - If true, don't make changes
   * @param {boolean} options.updateExisting - Update existing bindings
   * @param {boolean} options.createMissing - Create new bindings for unmatched MACs
   * @returns {Promise<Object>} Sync result
   */
  async syncDHCPLeases(deviceConfig, strapi, options = {}) {
    const { dryRun = false, updateExisting = true, createMissing = true } = options;
    
    const connection = this._createConnection(deviceConfig);
    const result = {
      success: false,
      timestamp: new Date().toISOString(),
      statistics: {
        totalLeases: 0,
        matchedDevices: 0,
        newBindings: 0,
        updatedBindings: 0,
        skippedLeases: 0,
        errors: 0
      },
      bindings: [],
      errors: []
    };

    try {
      await connection.connect();

      // 1. Get all DHCP leases from MikroTik
      const leases = await this._getDHCPLeases(connection);
      result.statistics.totalLeases = leases.length;

      // 2. Get all devices from database
      const devices = await strapi.entityService.findMany('api::device.device', {
        fields: ['id', 'name', 'macAddress', 'ipAddress', 'hostname', 'info'],
        populate: ['customer']
      });

      // Create MAC address lookup map
      const devicesByMac = new Map();
      devices.forEach(device => {
        if (device.macAddress) {
          const normalizedMac = device.macAddress.toUpperCase().replace(/[:-]/g, ':');
          devicesByMac.set(normalizedMac, device);
        }
      });

      // 3. Process each lease
      for (const lease of leases) {
        const leaseId = lease['.id'];
        const macAddress = lease['mac-address']?.toUpperCase();
        const currentComment = lease.comment || '';
        const existingSnmsId = this.extractSnmsId(currentComment);

        if (!macAddress) {
          result.statistics.skippedLeases++;
          continue;
        }

        // Normalize MAC for lookup
        const normalizedMac = macAddress.replace(/[:-]/g, ':');
        const matchedDevice = devicesByMac.get(normalizedMac);

        if (matchedDevice) {
          result.statistics.matchedDevices++;

          // Check if already has SNMS ID
          if (existingSnmsId) {
            const existingDeviceId = this.extractDeviceIdFromSnmsId(existingSnmsId);
            
            if (existingDeviceId === matchedDevice.id) {
              // Already correctly bound
              result.bindings.push({
                status: 'existing',
                leaseId,
                macAddress,
                ipAddress: lease.address,
                deviceId: matchedDevice.id,
                deviceName: matchedDevice.name,
                snmsId: existingSnmsId,
                comment: currentComment
              });
              continue;
            }
            
            // Different device ID - update if allowed
            if (!updateExisting) {
              result.statistics.skippedLeases++;
              continue;
            }
          }

          // Generate new SNMS ID
          const newSnmsId = this.generateUniqueId(macAddress, matchedDevice.id);
          
          // Build new comment (preserve existing non-SNMS comment)
          const cleanComment = currentComment.replace(/SNMS-[A-F0-9]{8}-\d+/g, '').trim();
          const newComment = cleanComment 
            ? `${newSnmsId} | ${cleanComment}` 
            : newSnmsId;

          const bindingInfo = {
            status: existingSnmsId ? 'updated' : 'new',
            leaseId,
            macAddress,
            ipAddress: lease.address,
            hostName: lease['host-name'],
            deviceId: matchedDevice.id,
            deviceName: matchedDevice.name,
            customerName: matchedDevice.customer?.name || 'N/A',
            snmsId: newSnmsId,
            previousComment: currentComment,
            newComment
          };

          if (!dryRun) {
            try {
              // Update MikroTik lease comment
              await this._updateLeaseComment(connection, leaseId, newComment);

              // Update device in database
              await strapi.entityService.update('api::device.device', matchedDevice.id, {
                data: {
                  ipAddress: lease.address,
                  lastSeen: new Date(),
                  dhcpLeaseId: newSnmsId,
                  info: this._appendToInfo(matchedDevice.info, `DHCP Lease ID: ${newSnmsId}`)
                }
              });

              if (existingSnmsId) {
                result.statistics.updatedBindings++;
              } else {
                result.statistics.newBindings++;
              }
            } catch (error) {
              result.statistics.errors++;
              result.errors.push({
                type: 'update_error',
                leaseId,
                macAddress,
                deviceId: matchedDevice.id,
                error: error.message
              });
              bindingInfo.status = 'error';
              bindingInfo.error = error.message;
            }
          } else {
            // Dry run - just count
            if (existingSnmsId) {
              result.statistics.updatedBindings++;
            } else {
              result.statistics.newBindings++;
            }
          }

          result.bindings.push(bindingInfo);
        } else {
          // No matching device in database
          result.statistics.skippedLeases++;
          
          if (createMissing) {
            result.bindings.push({
              status: 'unmatched',
              leaseId,
              macAddress,
              ipAddress: lease.address,
              hostName: lease['host-name'],
              comment: currentComment,
              suggestion: 'Device not found in database - consider adding it'
            });
          }
        }
      }

      await connection.close();
      result.success = true;
      
      return result;
    } catch (error) {
      try {
        await connection.close();
      } catch (e) {
        // Ignore close error
      }
      
      result.success = false;
      result.error = error.message;
      result.errors.push({
        type: 'connection_error',
        error: error.message
      });
      
      return result;
    }
  }

  /**
   * Append text to device info without duplicating
   * 
   * @param {string} existingInfo - Existing info text
   * @param {string} newInfo - New info to append
   * @returns {string} Updated info
   */
  _appendToInfo(existingInfo, newInfo) {
    if (!existingInfo) return newInfo;
    
    // Remove old DHCP Lease ID if present
    const cleanInfo = existingInfo.replace(/DHCP Lease ID: SNMS-[A-F0-9]{8}-\d+/g, '').trim();
    
    return cleanInfo ? `${cleanInfo}\n${newInfo}` : newInfo;
  }

  /**
   * Get binding status for a specific MAC address
   * 
   * @param {Object} deviceConfig - MikroTik device configuration
   * @param {string} macAddress - MAC address to check
   * @returns {Promise<Object>} Binding status
   */
  async getBindingStatus(deviceConfig, macAddress) {
    const connection = this._createConnection(deviceConfig);

    try {
      await connection.connect();

      const normalizedMac = macAddress.toUpperCase();
      const leases = await connection.write('/ip/dhcp-server/lease/print', [
        `?mac-address=${normalizedMac}`
      ]);

      await connection.close();

      if (leases.length === 0) {
        return {
          success: true,
          found: false,
          message: 'No DHCP lease found for this MAC address'
        };
      }

      const lease = leases[0];
      const snmsId = this.extractSnmsId(lease.comment);
      const deviceId = this.extractDeviceIdFromSnmsId(snmsId);

      return {
        success: true,
        found: true,
        lease: {
          id: lease['.id'],
          address: lease.address,
          macAddress: lease['mac-address'],
          hostName: lease['host-name'],
          server: lease.server,
          status: lease.status,
          comment: lease.comment
        },
        binding: snmsId ? {
          snmsId,
          deviceId,
          isBound: true
        } : {
          isBound: false,
          message: 'No SNMS binding found'
        }
      };
    } catch (error) {
      try {
        await connection.close();
      } catch (e) {
        // Ignore
      }
      
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Remove binding from a DHCP lease
   * 
   * @param {Object} deviceConfig - MikroTik device configuration
   * @param {string} macAddress - MAC address
   * @returns {Promise<Object>} Result
   */
  async removeBinding(deviceConfig, macAddress) {
    const connection = this._createConnection(deviceConfig);

    try {
      await connection.connect();

      const normalizedMac = macAddress.toUpperCase();
      const leases = await connection.write('/ip/dhcp-server/lease/print', [
        `?mac-address=${normalizedMac}`
      ]);

      if (leases.length === 0) {
        await connection.close();
        return {
          success: false,
          error: 'No DHCP lease found for this MAC address'
        };
      }

      const lease = leases[0];
      const currentComment = lease.comment || '';
      const snmsId = this.extractSnmsId(currentComment);

      if (!snmsId) {
        await connection.close();
        return {
          success: true,
          message: 'No SNMS binding to remove'
        };
      }

      // Remove SNMS ID from comment
      const newComment = currentComment.replace(/SNMS-[A-F0-9]{8}-\d+\s*\|?\s*/g, '').trim();

      await this._updateLeaseComment(connection, lease['.id'], newComment);
      await connection.close();

      return {
        success: true,
        message: 'Binding removed successfully',
        removedSnmsId: snmsId,
        previousComment: currentComment,
        newComment
      };
    } catch (error) {
      try {
        await connection.close();
      } catch (e) {
        // Ignore
      }
      
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Bulk sync all MikroTik devices
   * 
   * @param {Object} strapi - Strapi instance
   * @param {Object} options - Sync options
   * @returns {Promise<Object>} Combined sync results
   */
  async syncAllMikrotikDevices(strapi, options = {}) {
    const results = {
      success: true,
      timestamp: new Date().toISOString(),
      deviceResults: [],
      totalStatistics: {
        devicesProcessed: 0,
        totalLeases: 0,
        matchedDevices: 0,
        newBindings: 0,
        updatedBindings: 0,
        skippedLeases: 0,
        errors: 0
      }
    };

    try {
      // Get all MikroTik devices
      const mikrotikDevices = await strapi.entityService.findMany('api::mikrotik-device.mikrotik-device', {
        fields: ['id', 'deviceName', 'ipAddress', 'username', 'password', 'apiPort'],
        filters: {
          publishedAt: { $notNull: true }
        }
      });

      for (const mtDevice of mikrotikDevices) {
        const deviceConfig = {
          host: mtDevice.ipAddress,
          username: mtDevice.username,
          password: mtDevice.password,
          port: mtDevice.apiPort || 8728
        };

        const syncResult = await this.syncDHCPLeases(deviceConfig, strapi, options);

        results.deviceResults.push({
          mikrotikDeviceId: mtDevice.id,
          mikrotikDeviceName: mtDevice.deviceName,
          ...syncResult
        });

        // Aggregate statistics
        results.totalStatistics.devicesProcessed++;
        if (syncResult.success && syncResult.statistics) {
          results.totalStatistics.totalLeases += syncResult.statistics.totalLeases;
          results.totalStatistics.matchedDevices += syncResult.statistics.matchedDevices;
          results.totalStatistics.newBindings += syncResult.statistics.newBindings;
          results.totalStatistics.updatedBindings += syncResult.statistics.updatedBindings;
          results.totalStatistics.skippedLeases += syncResult.statistics.skippedLeases;
          results.totalStatistics.errors += syncResult.statistics.errors;
        }
      }

      return results;
    } catch (error) {
      results.success = false;
      results.error = error.message;
      return results;
    }
  }
}

// Export singleton instance
const service = new DHCPLeaseBindingService();

module.exports = service;
module.exports.DHCPLeaseBindingService = DHCPLeaseBindingService;

