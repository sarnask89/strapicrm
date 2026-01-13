'use strict';

module.exports = {
  async generateInvoice(subscription, customer, options = {}) {
    // Billing integration removed - return placeholder
    return {
      id: `invoice_${Date.now()}`,
      subscription: subscription.id,
      customer: customer.id,
      amount: subscription.price || 0,
      status: 'draft',
      createdAt: new Date(),
      ...options
    };
  },

  async processPayment(invoice, paymentData) {
    // Billing integration removed - return placeholder
    return {
      id: `payment_${Date.now()}`,
      invoice: invoice.id,
      status: 'completed',
      transactionId: `txn_${Date.now()}`,
      amount: invoice.amount,
      processedAt: new Date(),
      ...paymentData
    };
  },

  async calculateOutstandingBalance(customerId, invoices) {
    // Billing integration removed - calculate from invoices
    const total = (invoices || []).reduce((sum, inv) => {
      return sum + (inv.status === 'unpaid' ? inv.amount : 0);
    }, 0);
    return { customerId, outstandingBalance: total };
  },

  async generateRecurringInvoices(subscriptions, customers) {
    // Billing integration removed - return empty array
    return [];
  },

  async applyLateFees(invoice, lateFeeRate = 0.05) {
    // Billing integration removed - return unmodified invoice
    return invoice;
  }
};

