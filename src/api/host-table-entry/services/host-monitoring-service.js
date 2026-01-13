'use strict';

/**
 * Service do monitorowania liczby hostów na węzłach dostępowych
 * Uruchamia okresowe zbieranie danych i zapisuje metryki
 */

const hostTableService = require('./host-table-service');

module.exports = {
  /**
   * Uruchom monitoring - zbiera dane z węzłów dostępowych
   */
  async runMonitoring() {
    strapi.log.info('[Host Monitoring] Starting monitoring cycle...');
    
    try {
      const result = await hostTableService.collectFromAccessNodes();
      
      strapi.log.info(`[Host Monitoring] Completed. Processed ${result.nodesProcessed} nodes.`);
      
      return {
        success: true,
        timestamp: new Date().toISOString(),
        ...result,
      };
    } catch (error) {
      strapi.log.error('[Host Monitoring] Error:', error);
      return {
        success: false,
        timestamp: new Date().toISOString(),
        error: error.message,
      };
    }
  },

  /**
   * Pobierz aktualne liczby hostów na węzłach
   */
  async getCurrentHostCounts() {
    return await hostTableService.getHostCountsByNode();
  },
};





