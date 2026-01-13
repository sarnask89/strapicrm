'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::invoice.invoice', ({ strapi }) => ({
  async generate(ctx) {
    const { subscriptionId } = ctx.request.body;
    
    const subscription = await strapi.entityService.findOne('api::subscription.subscription', subscriptionId, {
      populate: ['customer']
    });

    if (!subscription) {
      return ctx.notFound('Subskrypcja nie znaleziona');
    }

    const billingService = require('../services/billing-service');
    const invoiceData = await billingService.generateInvoice(
      subscription,
      subscription.customer,
      ctx.request.body.options || {}
    );

    const invoice = await strapi.entityService.create('api::invoice.invoice', {
      data: {
        invoiceNumber: invoiceData.invoiceNumber,
        customer: subscription.customer.id,
        subscription: subscription.id,
        amount: invoiceData.total,
        currency: invoiceData.currency,
        issueDate: invoiceData.invoiceDate,
        dueDate: invoiceData.dueDate,
        status: 'sent',
        items: invoiceData.items
      }
    });

    return { data: invoice };
  },

  async processPayment(ctx) {
    const { id } = ctx.params;
    const paymentData = ctx.request.body;
    
    const invoice = await strapi.entityService.findOne('api::invoice.invoice', id, {
      populate: ['customer']
    });

    if (!invoice) {
      return ctx.notFound('Faktura nie znaleziona');
    }

    const billingService = require('../services/billing-service');
    const result = await billingService.processPayment(invoice, paymentData);

    if (result.success) {
      await strapi.entityService.update('api::invoice.invoice', id, {
        data: {
          status: 'paid',
          paidDate: result.payment.paymentDate
        }
      });
    }

    return { data: result };
  },

  async outstandingBalance(ctx) {
    const { customerId } = ctx.params;
    
    const invoices = await strapi.entityService.findMany('api::invoice.invoice', {
      filters: { customer: { id: customerId } },
      populate: ['customer']
    });

    const billingService = require('../services/billing-service');
    const result = await billingService.calculateOutstandingBalance(customerId, invoices);

    return { data: result };
  }
}));

