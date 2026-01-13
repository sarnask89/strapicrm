'use strict';

const dhcpMonitorService = require('../services/dhcp-monitor-service');

module.exports = {
  /**
   * Pobierz DHCP leases z urządzenia
   */
  async getDHCPLeases(ctx) {
    const { deviceId, deviceType, status, server } = ctx.query;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('deviceId and deviceType are required');
    }

    if (deviceType !== 'mikrotik') {
      return ctx.badRequest('Only mikrotik device type is currently supported');
    }

    try {
      const filters = {};
      if (status) filters.status = status;
      if (server) filters.server = server;

      const result = await dhcpMonitorService.getDHCPLeases(deviceId, filters);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in getDHCPLeases:', error);
      return ctx.badRequest(`Failed to get DHCP leases: ${error.message}`);
    }
  },

  /**
   * Pobierz DHCP leases z wielu urządzeń
   */
  async getDHCPLeasesFromMultiple(ctx) {
    const { deviceIds, status, server } = ctx.request.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return ctx.badRequest('deviceIds array is required');
    }

    try {
      const filters = {};
      if (status) filters.status = status;
      if (server) filters.server = server;

      const result = await dhcpMonitorService.getDHCPLeasesFromMultiple(deviceIds, filters);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in getDHCPLeasesFromMultiple:', error);
      return ctx.badRequest(`Failed to get DHCP leases: ${error.message}`);
    }
  },

  /**
   * Monitoruj konkretny adres IP w DHCP leases
   */
  async monitorIPAddress(ctx) {
    const { deviceIds, ipAddress } = ctx.request.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return ctx.badRequest('deviceIds array is required');
    }

    if (!ipAddress) {
      return ctx.badRequest('ipAddress is required');
    }

    try {
      const result = await dhcpMonitorService.monitorIPAddress(deviceIds, ipAddress);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in monitorIPAddress:', error);
      return ctx.badRequest(`Failed to monitor IP address: ${error.message}`);
    }
  },

  /**
   * Monitoruj konkretny adres MAC w DHCP leases
   */
  async monitorMACAddress(ctx) {
    const { deviceIds, macAddress } = ctx.request.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return ctx.badRequest('deviceIds array is required');
    }

    if (!macAddress) {
      return ctx.badRequest('macAddress is required');
    }

    try {
      const result = await dhcpMonitorService.monitorMACAddress(deviceIds, macAddress);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in monitorMACAddress:', error);
      return ctx.badRequest(`Failed to monitor MAC address: ${error.message}`);
    }
  },

  /**
   * Monitoruj leases według statusu
   */
  async monitorByStatus(ctx) {
    const { deviceIds, status } = ctx.request.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return ctx.badRequest('deviceIds array is required');
    }

    if (!status) {
      return ctx.badRequest('status is required');
    }

    try {
      const result = await dhcpMonitorService.monitorByStatus(deviceIds, status);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in monitorByStatus:', error);
      return ctx.badRequest(`Failed to monitor by status: ${error.message}`);
    }
  },

  /**
   * Pobierz DHCP leases z węzła dostępowego
   */
  async getDHCPLeasesFromAccessNode(ctx) {
    const { nodeId } = ctx.params;
    const { status, server } = ctx.query;

    if (!nodeId) {
      return ctx.badRequest('nodeId is required');
    }

    try {
      const filters = {};
      if (status) filters.status = status;
      if (server) filters.server = server;

      const result = await dhcpMonitorService.getDHCPLeasesFromAccessNode(nodeId, filters);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in getDHCPLeasesFromAccessNode:', error);
      return ctx.badRequest(`Failed to get DHCP leases from access node: ${error.message}`);
    }
  },

  /**
   * Pobierz statystyki DHCP leases
   */
  async getDHCPLeasesStatistics(ctx) {
    const { deviceId, deviceType } = ctx.query;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('deviceId and deviceType are required');
    }

    if (deviceType !== 'mikrotik') {
      return ctx.badRequest('Only mikrotik device type is currently supported');
    }

    try {
      const result = await dhcpMonitorService.getDHCPLeasesStatistics(deviceId);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in getDHCPLeasesStatistics:', error);
      return ctx.badRequest(`Failed to get DHCP leases statistics: ${error.message}`);
    }
  },
};





