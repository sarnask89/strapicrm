'use strict';

const arpMonitorService = require('../services/arp-monitor-service');

module.exports = {
  /**
   * Pobierz tabelę ARP z urządzenia
   */
  async getARPTable(ctx) {
    const { deviceId, deviceType } = ctx.query;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('deviceId and deviceType are required');
    }

    if (deviceType !== 'mikrotik') {
      return ctx.badRequest('Only mikrotik device type is currently supported');
    }

    try {
      const result = await arpMonitorService.getARPTable(deviceId);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in getARPTable:', error);
      return ctx.badRequest(`Failed to get ARP table: ${error.message}`);
    }
  },

  /**
   * Pobierz tabele ARP z wielu urządzeń
   */
  async getARPTablesFromMultiple(ctx) {
    const { deviceIds } = ctx.request.body;

    if (!deviceIds || !Array.isArray(deviceIds) || deviceIds.length === 0) {
      return ctx.badRequest('deviceIds array is required');
    }

    try {
      const result = await arpMonitorService.getARPTablesFromMultiple(deviceIds);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in getARPTablesFromMultiple:', error);
      return ctx.badRequest(`Failed to get ARP tables: ${error.message}`);
    }
  },

  /**
   * Monitoruj konkretny adres IP w tabelach ARP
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
      const result = await arpMonitorService.monitorIPAddress(deviceIds, ipAddress);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in monitorIPAddress:', error);
      return ctx.badRequest(`Failed to monitor IP address: ${error.message}`);
    }
  },

  /**
   * Monitoruj konkretny adres MAC w tabelach ARP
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
      const result = await arpMonitorService.monitorMACAddress(deviceIds, macAddress);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in monitorMACAddress:', error);
      return ctx.badRequest(`Failed to monitor MAC address: ${error.message}`);
    }
  },

  /**
   * Pobierz tabele ARP z węzła dostępowego
   */
  async getARPFromAccessNode(ctx) {
    const { nodeId } = ctx.params;

    if (!nodeId) {
      return ctx.badRequest('nodeId is required');
    }

    try {
      const result = await arpMonitorService.getARPFromAccessNode(nodeId);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in getARPFromAccessNode:', error);
      return ctx.badRequest(`Failed to get ARP from access node: ${error.message}`);
    }
  },
};

