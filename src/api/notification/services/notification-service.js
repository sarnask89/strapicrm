'use strict';

const notificationService = require('../../../../services/MICROSERVICES/notification-service');

module.exports = {
  async sendEmail(to, subject, template, data) {
    return notificationService.sendEmail(to, subject, template, data);
  },

  async sendSMS(phoneNumber, message) {
    return notificationService.sendSMS(phoneNumber, message);
  },

  async sendInvoiceEmail(customer, invoice) {
    return notificationService.sendInvoiceEmail(customer, invoice);
  },

  async sendPaymentReminder(customer, invoice) {
    return notificationService.sendPaymentReminder(customer, invoice);
  },

  async sendServiceActivation(customer, subscription) {
    return notificationService.sendServiceActivation(customer, subscription);
  },

  async sendServiceSuspension(customer, subscription, reason) {
    return notificationService.sendServiceSuspension(customer, subscription, reason);
  }
};

