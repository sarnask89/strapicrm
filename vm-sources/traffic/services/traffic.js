'use strict';

const trafficAnalysisService = require('../../../../services/SNMP/traffic-analysis-service');

module.exports = {
  /**
   * Get current interface statistics
   */
  async getCurrentStats(deviceConfig, deviceType) {
    return trafficAnalysisService.getInterfaceStats(deviceConfig, deviceType);
  },

  /**
   * Analyze traffic over time period
   */
  async analyzeTraffic(deviceConfig, deviceType, durationSeconds = 10) {
    return trafficAnalysisService.analyzeTraffic(deviceConfig, deviceType, durationSeconds);
  },

  /**
   * Store traffic snapshot in database
   */
  async storeSnapshot(strapi, deviceId, deviceType, analysis, deviceRelation = null) {
    const trafficData = analysis.interfaces.map(iface => ({
      deviceId: String(deviceId),
      deviceType,
      interfaceName: iface.interface || iface.name,
      interfaceIndex: iface.index,
      rxBytes: iface.totalRxBytes || 0,
      txBytes: iface.totalTxBytes || 0,
      rxPackets: iface.rxPacketsPerSecond ? Math.round(iface.rxPacketsPerSecond * analysis.duration) : 0,
      txPackets: iface.txPacketsPerSecond ? Math.round(iface.txPacketsPerSecond * analysis.duration) : 0,
      rxMbps: iface.rxMbps || 0,
      txMbps: iface.txMbps || 0,
      utilization: iface.utilization || 0,
      speed: iface.speed || 0,
      snapshot: iface,
      ...deviceRelation
    }));

    // Store each interface snapshot
    const stored = await Promise.all(
      trafficData.map(data => 
        strapi.entityService.create('api::traffic-stat.traffic-stat', { data })
          .catch(err => ({ error: err.message, data }))
      )
    );

    return stored;
  },

  /**
   * Get historical traffic data
   */
  async getHistoricalData(strapi, deviceId, startDate, endDate, interfaceName = null) {
    const filters = {
      deviceId: String(deviceId),
      createdAt: {
        $gte: startDate,
        $lte: endDate
      }
    };

    if (interfaceName) {
      filters.interfaceName = interfaceName;
    }

    return strapi.entityService.findMany('api::traffic-stat.traffic-stat', {
      filters,
      sort: { createdAt: 'desc' },
      limit: 1000
    });
  }
};




