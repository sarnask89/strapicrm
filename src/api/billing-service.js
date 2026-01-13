'use strict';

const billingService = require('../../../../services/MICROSERVICES/billing-service');

module.exports = {
  async generateInvoice(subscription, customer, options = {}) {
    return billingService.generateInvoice(subscription, customer, options);
  },

  async processPayment(invoice, paymentData) {
    return billingService.processPayment(invoice, paymentData);
  },

  async calculateOutstandingBalance(customerId, invoices) {
    return billingService.calculateOutstandingBalance(customerId, invoices);
  },

  async generateRecurringInvoices(subscriptions, customers) {
    return billingService.generateRecurringInvoices(subscriptions, customers);
  },

  async applyLateFees(invoice, lateFeeRate = 0.05) {
    return billingService.applyLateFees(invoice, lateFeeRate);
  }
};

