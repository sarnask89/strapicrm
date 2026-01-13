/**
 * MikroTik User Manager to RADIUS Configuration Service
 * 
 * This microservice generates User Manager configurations for RADIUS
 * authentication in DHCP services. It creates user profiles, limits,
 * and RADIUS settings for DHCP client authentication.
 * 
 * Usage:
 *   const service = require('./user-manager-radius-service');
 *   const config = await service.generateRadiusConfig(deviceConfig, userData);
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;

class UserManagerRadiusService {
  /**
   * Generate User Manager configuration for RADIUS authentication with DHCP
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {string} deviceConfig.host - Device IP address
   * @param {string} deviceConfig.username - Username
   * @param {string} deviceConfig.password - Password
   * @param {number} deviceConfig.port - API port (default: 8728)
   * @param {Object} userData - User data for configuration
   * @param {string} userData.username - Username
   * @param {string} userData.password - Password
   * @param {string} userData.profile - Profile name
   * @param {string} userData.macAddress - MAC address (optional)
   * @param {string} userData.ipAddress - Static IP address (optional)
   * @param {Object} radiusConfig - RADIUS configuration
   * @param {string} radiusConfig.server - RADIUS server IP
   * @param {number} radiusConfig.port - RADIUS server port (default: 1812)
   * @param {string} radiusConfig.secret - RADIUS shared secret
   * @param {boolean} applyConfig - Whether to apply configuration (default: false)
   * @returns {Promise<Object>} Configuration result
   */
  async generateRadiusConfig(deviceConfig, userData, radiusConfig, applyConfig = false) {
    const connection = new RouterOSAPI({
      host: deviceConfig.host,
      user: deviceConfig.username,
      password: deviceConfig.password,
      port: deviceConfig.port || 8728,
      timeout: 30,
    });

    try {
      await connection.connect();

      const commands = [];
      const configScript = [];

      // Step 1: Configure RADIUS client (if not exists)
      const radiusClients = await connection.write('/radius/print', []);
      const radiusExists = radiusClients.some(r => r.address === radiusConfig.server);

      if (!radiusExists) {
        configScript.push({
          command: '/radius/add',
          params: {
            'address': radiusConfig.server,
            'port': radiusConfig.port || 1812,
            'secret': radiusConfig.secret,
            'service': 'dhcp',
            'timeout': '10s',
            'disabled': 'no'
          },
          description: 'Add RADIUS client for DHCP authentication'
        });
      }

      // Step 2: Create User Manager profile (if not exists)
      const profiles = await connection.write('/user-manager/profile/print', []);
      const profileExists = profiles.some(p => p.name === userData.profile);

      if (!profileExists) {
        configScript.push({
          command: '/user-manager/profile/add',
          params: {
            'name': userData.profile,
            'local-traffic': 'yes',
            'only-one': 'yes',
            'shared-users': '1'
          },
          description: 'Create User Manager profile'
        });
      }

      // Step 3: Configure profile limits (bandwidth, data, etc.)
      if (userData.bandwidthDown || userData.bandwidthUp) {
        const limitName = `limit_${userData.profile}`;
        configScript.push({
          command: '/user-manager/profile/limit/add',
          params: {
            'profile': userData.profile,
            'name': limitName,
            'limit-type': 'time',
            'time-limit': userData.timeLimit || '1d'
          },
          description: 'Add time limit to profile'
        });

        if (userData.bandwidthDown || userData.bandwidthUp) {
          configScript.push({
            command: '/user-manager/profile/limit/add',
            params: {
              'profile': userData.profile,
              'name': `bw_${userData.profile}`,
              'limit-type': 'data',
              'data-limit': userData.dataLimit || '0'
            },
            description: 'Add data limit to profile'
          });
        }
      }

      // Step 4: Create User Manager user
      const userParams = {
        'name': userData.username,
        'password': userData.password,
        'profile': userData.profile
      };

      if (userData.macAddress) {
        userParams['mac-address'] = userData.macAddress;
      }

      if (userData.ipAddress) {
        userParams['static-ip'] = userData.ipAddress;
      }

      configScript.push({
        command: '/user-manager/user/add',
        params: userParams,
        description: 'Create User Manager user'
      });

      // Step 5: Configure DHCP server to use RADIUS
      const dhcpServers = await connection.write('/ip/dhcp-server/print', []);
      
      for (const server of dhcpServers) {
        if (!server['use-radius'] || server['use-radius'] === 'false') {
          configScript.push({
            command: '/ip/dhcp-server/set',
            params: {
              '.id': server['.id'],
              'use-radius': 'yes'
            },
            description: `Enable RADIUS for DHCP server ${server.name}`
          });
        }
      }

      // Generate RouterOS script
      const rosScript = this.generateRouterOSScript(configScript);

      // Apply configuration if requested
      if (applyConfig) {
        const results = [];
        for (const item of configScript) {
          try {
            const params = Object.entries(item.params).map(([key, value]) => 
              `${key}=${value}`
            ).join(' ');
            
            const command = `${item.command} ${params}`;
            const result = await connection.write(item.command.split('/').slice(1), 
              Object.entries(item.params).map(([key, value]) => `${key}=${value}`)
            );
            
            results.push({
              command: item.command,
              description: item.description,
              success: true,
              result: result
            });
          } catch (error) {
            results.push({
              command: item.command,
              description: item.description,
              success: false,
              error: error.message
            });
          }
        }

        await connection.close();
        return {
          success: true,
          applied: true,
          timestamp: new Date().toISOString(),
          results: results,
          script: rosScript
        };
      }

      await connection.close();
      return {
        success: true,
        applied: false,
        timestamp: new Date().toISOString(),
        script: rosScript,
        commands: configScript
      };
    } catch (error) {
      await connection.close();
      return {
        success: false,
        error: error.message,
        script: null
      };
    }
  }

  /**
   * Generate RouterOS script from configuration commands
   * 
   * @param {Array} configScript - Array of command objects
   * @returns {string} RouterOS script
   */
  generateRouterOSScript(configScript) {
    const lines = [
      '# User Manager to RADIUS Configuration Script',
      '# Generated: ' + new Date().toISOString(),
      ''
    ];

    for (const item of configScript) {
      lines.push(`# ${item.description}`);
      const params = Object.entries(item.params)
        .map(([key, value]) => `${key}=${value}`)
        .join(' ');
      lines.push(`${item.command} ${params}`);
      lines.push('');
    }

    return lines.join('\n');
  }

  /**
   * Create user with RADIUS authentication for DHCP
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {Object} userData - User data
   * @param {Object} radiusConfig - RADIUS configuration
   * @returns {Promise<Object>} Creation result
   */
  async createRadiusUser(deviceConfig, userData, radiusConfig) {
    return this.generateRadiusConfig(deviceConfig, userData, radiusConfig, true);
  }

  /**
   * Generate configuration for multiple users
   * 
   * @param {Object} deviceConfig - Device configuration
   * @param {Array} usersData - Array of user data objects
   * @param {Object} radiusConfig - RADIUS configuration
   * @param {boolean} applyConfig - Whether to apply
   * @returns {Promise<Object>} Batch configuration result
   */
  async generateBatchRadiusConfig(deviceConfig, usersData, radiusConfig, applyConfig = false) {
    const results = [];

    for (const userData of usersData) {
      const result = await this.generateRadiusConfig(
        deviceConfig,
        userData,
        radiusConfig,
        applyConfig
      );
      results.push({
        username: userData.username,
        ...result
      });
    }

    return {
      success: true,
      timestamp: new Date().toISOString(),
      totalUsers: usersData.length,
      results: results
    };
  }
}

// Export singleton instance
const service = new UserManagerRadiusService();

module.exports = service;
module.exports.UserManagerRadiusService = UserManagerRadiusService;

