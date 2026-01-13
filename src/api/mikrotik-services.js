'use strict';

const bridgeHosts = require('../../../../services/MIKROTIK/bridge-hosts-service');
const dhcpLeases = require('../../../../services/MIKROTIK/dhcp-leases-service');
const userManager = require('../../../../services/MIKROTIK/user-manager-radius-service');
const ping = require('../../../../services/MIKROTIK/ping-service');
const arpPing = require('../../../../services/MIKROTIK/arp-ping-service');

module.exports = {
  async listBridgeHosts(device) {
    return bridgeHosts.listBridgeHosts({
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728
    });
  },

  async listDHCPLeases(device, filters = {}) {
    return dhcpLeases.listDHCPLeases({
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728,
      ...filters
    });
  },

  async generateRadiusConfig(device, userData, radiusConfig, applyConfig = false) {
    return userManager.generateRadiusConfig(
      {
        host: device.ipAddress,
        username: device.username,
        password: device.password,
        port: device.apiPort || 8728
      },
      userData,
      radiusConfig,
      applyConfig
    );
  },

  async ping(device, target, options = {}) {
    return ping.ping({
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728
    }, target, options);
  },

  async arpPing(device, target, options = {}) {
    return arpPing.arpPing({
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728
    }, target, options);
  }
};

