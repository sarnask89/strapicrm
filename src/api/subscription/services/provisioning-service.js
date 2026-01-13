'use strict';

const provisioningService = require('../../../../services/MICROSERVICES/provisioning-service');

module.exports = {
  async activateService(customer, subscription, device, networkDevice) {
    return provisioningService.activateService(customer, subscription, device, networkDevice);
  },

  async modifyService(subscription, newPlan, networkDevice, device) {
    return provisioningService.modifyService(subscription, newPlan, networkDevice, device);
  },

  async deactivateService(subscription, networkDevice, device) {
    return provisioningService.deactivateService(subscription, networkDevice, device);
  }
};

