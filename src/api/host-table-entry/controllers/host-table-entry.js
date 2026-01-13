'use strict';

const { createCoreController } = require('@strapi/strapi').factories;
const hostTableService = require('../services/host-table-service');

module.exports = createCoreController('api::host-table-entry.host-table-entry', ({ strapi }) => ({
  /**
   * Uruchom zbieranie danych z urządzenia
   */
  async collect(ctx) {
    const { deviceId, deviceType } = ctx.request.body;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('deviceId and deviceType are required');
    }

    if (!['mikrotik', 'dasan'].includes(deviceType)) {
      return ctx.badRequest('deviceType must be "mikrotik" or "dasan"');
    }

    try {
      let result;
      if (deviceType === 'mikrotik') {
        result = await hostTableService.collectFromMikrotik(deviceId);
      } else {
        result = await hostTableService.collectFromDasan(deviceId);
      }

      return { data: result };
    } catch (error) {
      strapi.log.error('Error in collect:', error);
      return ctx.badRequest(`Failed to collect: ${error.message}`);
    }
  },

  /**
   * Zbierz dane ze wszystkich urządzeń
   */
  async collectAll(ctx) {
    try {
      const result = await hostTableService.collectAll();
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in collectAll:', error);
      return ctx.badRequest(`Failed to collect all: ${error.message}`);
    }
  },

  /**
   * Pobierz hosty dla klienta
   */
  async getByCustomer(ctx) {
    const { customerId } = ctx.params;

    if (!customerId) {
      return ctx.badRequest('customerId is required');
    }

    try {
      const entries = await hostTableService.getHostsForCustomer(customerId);
      return { data: entries };
    } catch (error) {
      strapi.log.error('Error in getByCustomer:', error);
      return ctx.badRequest(`Failed to get hosts for customer: ${error.message}`);
    }
  },

  /**
   * Pobierz historię hosta (wszystkie wpisy dla danego MAC/IP)
   */
  async getHostHistory(ctx) {
    const { macAddress, ipAddress, startDate, endDate, limit } = ctx.query;

    if (!macAddress && !ipAddress) {
      return ctx.badRequest('macAddress or ipAddress is required');
    }

    try {
      const options = {};
      if (startDate) {
        options.startDate = new Date(startDate);
      }
      if (endDate) {
        options.endDate = new Date(endDate);
      }
      if (limit) {
        options.limit = parseInt(limit, 10);
      }

      const history = await hostTableService.getHostHistory(
        macAddress,
        ipAddress,
        options
      );

      return {
        data: {
          macAddress,
          ipAddress,
          count: history.length,
          history,
        },
      };
    } catch (error) {
      strapi.log.error('Error in getHostHistory:', error);
      return ctx.badRequest(`Failed to get host history: ${error.message}`);
    }
  },

  /**
   * Pobierz hosty dla urządzenia źródłowego
   */
  async getBySourceDevice(ctx) {
    const { deviceId, deviceType } = ctx.query;

    if (!deviceId || !deviceType) {
      return ctx.badRequest('deviceId and deviceType are required');
    }

    if (!['mikrotik', 'dasan'].includes(deviceType)) {
      return ctx.badRequest('deviceType must be "mikrotik" or "dasan"');
    }

    try {
      const entries = await hostTableService.getHostsForSourceDevice(deviceId, deviceType);
      return { data: entries };
    } catch (error) {
      strapi.log.error('Error in getBySourceDevice:', error);
      return ctx.badRequest(`Failed to get hosts for device: ${error.message}`);
    }
  },

  /**
   * Pobierz liczbę hostów na węzłach dostępowych
   */
  async getHostCountsByNode(ctx) {
    try {
      const counts = await hostTableService.getHostCountsByNode();
      return { data: counts };
    } catch (error) {
      strapi.log.error('Error in getHostCountsByNode:', error);
      return ctx.badRequest(`Failed to get host counts: ${error.message}`);
    }
  },

  /**
   * Uruchom monitoring węzłów dostępowych
   */
  async runMonitoring(ctx) {
    try {
      const monitoringService = require('../services/host-monitoring-service');
      const result = await monitoringService.runMonitoring();
      return { data: result };
    } catch (error) {
      strapi.log.error('Error in runMonitoring:', error);
      return ctx.badRequest(`Failed to run monitoring: ${error.message}`);
    }
  },

  /**
   * Sprawdź alerty związane z nagłymi zmianami liczby hostów
   */
  async checkAlerts(ctx) {
    const { dropThresholdPercent, dropThresholdAbsolute, lookbackMinutes, nodeId } = ctx.query;

    try {
      const alertService = require('../services/host-alert-service');

      const options = {};
      if (dropThresholdPercent) {
        options.dropThresholdPercent = parseFloat(dropThresholdPercent);
      }
      if (dropThresholdAbsolute) {
        options.dropThresholdAbsolute = parseInt(dropThresholdAbsolute, 10);
      }
      if (lookbackMinutes) {
        options.lookbackMinutes = parseInt(lookbackMinutes, 10);
      }

      let result;
      if (nodeId) {
        // Sprawdź alerty dla konkretnego węzła
        result = await alertService.checkNodeAlerts(parseInt(nodeId, 10), options);
      } else {
        // Sprawdź alerty dla wszystkich węzłów
        result = await alertService.detectHostDrop(options);
      }

      return { data: result };
    } catch (error) {
      strapi.log.error('Error in checkAlerts:', error);
      return ctx.badRequest(`Failed to check alerts: ${error.message}`);
    }
  },
}));

