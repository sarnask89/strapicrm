'use strict';

const monitoringService = require('../../../../services/MICROSERVICES/monitoring-service');

module.exports = {
  async checkDeviceStatus(device, deviceConfig) {
    return monitoringService.checkDeviceStatus(device, deviceConfig);
  },

  async monitorBandwidth(device, subscription, deviceConfig) {
    return monitoringService.monitorBandwidth(device, subscription, deviceConfig);
  },

  async checkServiceHealth(customer, subscription, device) {
    return monitoringService.checkServiceHealth(customer, subscription, device);
  },

  async getNetworkStatistics(networkDevice, deviceConfig) {
    return monitoringService.getNetworkStatistics(networkDevice, deviceConfig);
  },

  async monitorDevices(devices, deviceConfigs) {
    return monitoringService.monitorDevices(devices, deviceConfigs);
  },

  async generateAlerts(monitoringResults) {
    return monitoringService.generateAlerts(monitoringResults);
  }
};

