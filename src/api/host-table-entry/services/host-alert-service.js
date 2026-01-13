'use strict';

/**
 * Service do wykrywania alertów związanych z nagłymi zmianami liczby hostów
 */

const hostTableService = require('./host-table-service');

module.exports = {
  /**
   * Porównaj obecną liczbę hostów z poprzednią i wykryj nagłe spadki
   * @param {Array} currentCounts - Obecne liczby hostów (z getHostCountsByNode)
   * @param {Array} previousCounts - Poprzednie liczby hostów
   * @param {Object} options - Opcje wykrywania
   * @param {number} options.dropThresholdPercent - Procent spadku aby wygenerować alert (default: 30)
   * @param {number} options.dropThresholdAbsolute - Bezwzględna liczba spadku (default: 10)
   * @returns {Array} Tablica alertów
   */
  compareHostCounts(currentCounts, previousCounts, options = {}) {
    const {
      dropThresholdPercent = 30,
      dropThresholdAbsolute = 10,
    } = options;

    const alerts = [];
    const previousMap = new Map();
    
    // Stwórz mapę poprzednich wartości
    for (const prev of previousCounts || []) {
      const key = `${prev.nodeId || prev.id}-${prev.deviceId || ''}`;
      previousMap.set(key, prev);
    }

    // Porównaj z obecnymi wartościami
    for (const current of currentCounts || []) {
      const key = `${current.nodeId || current.id}-${current.deviceId || ''}`;
      const previous = previousMap.get(key);

      if (previous && previous.hostCount > 0) {
        const drop = previous.hostCount - current.hostCount;
        const dropPercent = (drop / previous.hostCount) * 100;

        // Sprawdź czy jest znaczący spadek
        if (drop >= dropThresholdAbsolute || dropPercent >= dropThresholdPercent) {
          alerts.push({
            nodeId: current.nodeId || current.id,
            nodeName: current.nodeName || current.name,
            deviceId: current.deviceId,
            previousCount: previous.hostCount,
            currentCount: current.hostCount,
            drop: drop,
            dropPercent: Math.round(dropPercent * 100) / 100,
            severity: dropPercent >= 50 ? 'critical' : dropPercent >= 30 ? 'warning' : 'info',
            timestamp: new Date(),
            message: `Nagły spadek liczby hostów: ${previous.hostCount} → ${current.hostCount} (spadek o ${drop}, ${Math.round(dropPercent)}%)`,
          });
        }
      }
    }

    return alerts;
  },

  /**
   * Pobierz poprzednie liczby hostów z określonego okresu
   * @param {number} lookbackMinutes - Minuty wstecz dla porównania
   * @returns {Promise<Array>} Poprzednie liczby hostów
   */
  async getPreviousHostCounts(lookbackMinutes = 30) {
    const lookbackDate = new Date();
    lookbackDate.setMinutes(lookbackDate.getMinutes() - lookbackMinutes);

    // Pobierz węzły i urządzenia
    const nodes = await strapi.entityService.findMany('api::network-node.network-node', {
      populate: ['devices', 'devices.mikrotikDevice', 'devices.dasanDevice'],
    });

    const previousCounts = [];

    for (const node of nodes || []) {
      const nodeDevices = node.devices || [];
      
      const sourceDeviceIds = [];
      for (const device of nodeDevices) {
        if (device.mikrotikDevice) {
          sourceDeviceIds.push({ deviceId: device.mikrotikDevice.id, deviceType: 'mikrotik' });
        }
        if (device.dasanDevice) {
          sourceDeviceIds.push({ deviceId: device.dasanDevice.id, deviceType: 'dasan' });
        }
      }

      if (sourceDeviceIds.length === 0) {
        previousCounts.push({
          nodeId: node.id,
          nodeName: node.name || `Node ${node.id}`,
          deviceId: null,
          hostCount: 0,
        });
        continue;
      }

      // Pobierz wpisy z początku okresu lookback (jako "poprzednia" wartość)
      const periodStart = new Date(lookbackDate);
      const periodEnd = new Date(lookbackDate.getTime() + lookbackMinutes * 60 * 1000);

      const filters = {
        $or: sourceDeviceIds.map(({ deviceId, deviceType }) => ({
          sourceDeviceId: deviceId,
          sourceDeviceType: deviceType,
        })),
        collectedAt: {
          $gte: periodStart.toISOString(),
          $lte: periodEnd.toISOString(),
        },
      };

      const entries = await strapi.entityService.findMany('api::host-table-entry.host-table-entry', {
        filters,
        sort: { collectedAt: 'ASC' },
        limit: 10000, // Większy limit dla lepszej dokładności
      });

      // Agregacja - unikalne hosty (po MAC lub IP)
      const uniqueHosts = new Set();
      for (const entry of entries || []) {
        const key = entry.macAddress || entry.ipAddress;
        if (key) {
          uniqueHosts.add(key);
        }
      }

      previousCounts.push({
        nodeId: node.id,
        nodeName: node.name || `Node ${node.id}`,
        deviceId: sourceDeviceIds.length > 0 ? sourceDeviceIds[0].deviceId : null,
        hostCount: uniqueHosts.size,
      });
    }

    return previousCounts;
  },

  /**
   * Wykryj nagłe spadki liczby hostów na węzłach
   * @param {Object} options - Opcje wykrywania
   * @param {number} options.dropThresholdPercent - Procent spadku (default: 30)
   * @param {number} options.dropThresholdAbsolute - Bezwzględna liczba spadku (default: 10)
   * @param {number} options.lookbackMinutes - Minuty wstecz dla porównania (default: 30)
   * @returns {Promise<Object>} Wynik z alertami
   */
  async detectHostDrop(options = {}) {
    const {
      dropThresholdPercent = 30,
      dropThresholdAbsolute = 10,
      lookbackMinutes = 30,
    } = options;

    try {
      // Pobierz obecne liczby hostów
      const currentCounts = await hostTableService.getHostCountsByNode();

      // Pobierz poprzednie liczby hostów
      const previousCounts = await this.getPreviousHostCounts(lookbackMinutes);

      // Porównaj i wygeneruj alerty
      const alerts = this.compareHostCounts(currentCounts, previousCounts, {
        dropThresholdPercent,
        dropThresholdAbsolute,
      });

      // Loguj alerty jeśli są krytyczne
      if (alerts.length > 0) {
        const criticalAlerts = alerts.filter(a => a.severity === 'critical');
        const warningAlerts = alerts.filter(a => a.severity === 'warning');
        
        if (criticalAlerts.length > 0) {
          strapi.log.warn(`[Host Alert] ${criticalAlerts.length} critical alerts detected:`, criticalAlerts);
        }
        if (warningAlerts.length > 0) {
          strapi.log.info(`[Host Alert] ${warningAlerts.length} warning alerts detected:`, warningAlerts);
        }
      }

      return {
        success: true,
        timestamp: new Date(),
        nodesChecked: currentCounts.length,
        alertsCount: alerts.length,
        criticalCount: alerts.filter(a => a.severity === 'critical').length,
        warningCount: alerts.filter(a => a.severity === 'warning').length,
        alerts,
        currentCounts,
        previousCounts,
      };
    } catch (error) {
      strapi.log.error('[Host Alert] Error in detectHostDrop:', error);
      throw error;
    }
  },

  /**
   * Sprawdź alerty dla konkretnego węzła
   * @param {number} nodeId - ID węzła
   * @param {Object} options - Opcje wykrywania
   * @returns {Promise<Object>} Wynik z alertami dla węzła
   */
  async checkNodeAlerts(nodeId, options = {}) {
    const {
      dropThresholdPercent = 30,
      dropThresholdAbsolute = 10,
      lookbackMinutes = 30,
    } = options;

    try {
      // Pobierz obecne liczby hostów
      const currentCounts = await hostTableService.getHostCountsByNode();
      const currentForNode = currentCounts.find(c => (c.nodeId || c.id) === nodeId);

      if (!currentForNode) {
        return {
          success: false,
          error: `Node ${nodeId} not found in current counts`,
        };
      }

      // Pobierz poprzednie liczby hostów
      const previousCounts = await this.getPreviousHostCounts(lookbackMinutes);
      const previousForNode = previousCounts.find(p => (p.nodeId || p.id) === nodeId);

      if (!previousForNode) {
        return {
          success: true,
          nodeId,
          alerts: [],
          message: 'No previous data available for comparison',
        };
      }

      // Porównaj
      const alerts = this.compareHostCounts([currentForNode], [previousForNode], {
        dropThresholdPercent,
        dropThresholdAbsolute,
      });

      return {
        success: true,
        nodeId,
        timestamp: new Date(),
        alertsCount: alerts.length,
        alerts,
        currentCount: currentForNode.hostCount,
        previousCount: previousForNode.hostCount,
      };
    } catch (error) {
      strapi.log.error(`[Host Alert] Error in checkNodeAlerts for node ${nodeId}:`, error);
      throw error;
    }
  },
};





