'use strict';

/**
 * DHCP Binding Service Wrapper
 * 
 * Wraps the MikroTik DHCP Lease Binding Service for use in Strapi
 */

const dhcpBindingService = require('../../../services/MIKROTIK/dhcp-lease-binding-service');

module.exports = {
  /**
   * Sync DHCP leases for a MikroTik device
   */
  async syncDevice(deviceConfig, options = {}) {
    return dhcpBindingService.syncDHCPLeases(deviceConfig, strapi, options);
  },

  /**
   * Sync all MikroTik devices
   */
  async syncAll(options = {}) {
    return dhcpBindingService.syncAllMikrotikDevices(strapi, options);
  },

  /**
   * Get binding status for a MAC address
   */
  async getStatus(deviceConfig, macAddress) {
    return dhcpBindingService.getBindingStatus(deviceConfig, macAddress);
  },

  /**
   * Remove binding from a MAC address
   */
  async removeBinding(deviceConfig, macAddress) {
    return dhcpBindingService.removeBinding(deviceConfig, macAddress);
  }
};





