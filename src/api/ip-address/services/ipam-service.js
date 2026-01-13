'use strict';

const ipamService = require('../../../../services/MICROSERVICES/ipam-service');

module.exports = {
  async allocateIP(subscription, device, allocationType = 'dynamic') {
    return ipamService.allocateIP(subscription, device, allocationType);
  },

  async releaseIP(ipAddress) {
    return ipamService.releaseIP(ipAddress);
  },

  async reserveIP(ipAddress, subscription, device) {
    return ipamService.reserveIP(ipAddress, subscription, device);
  },

  async getIPInfo(ipAddress) {
    return ipamService.getIPInfo(ipAddress);
  },

  async getIPsByCustomer(customerId) {
    return ipamService.getIPsByCustomer(customerId);
  },

  async getSubnetUtilization(subnetId) {
    return ipamService.getSubnetUtilization(subnetId);
  }
};

