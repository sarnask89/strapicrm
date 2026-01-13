'use strict';

module.exports = {
  /**
   * Network reports
   */
  async networkReport(ctx) {
    const { startDate, endDate, deviceId } = ctx.query;

    try {
      // Aggregate network statistics
      const devices = deviceId 
        ? [await ctx.strapi.entityService.findOne('api::device.device', deviceId)]
        : await ctx.strapi.entityService.findMany('api::device.device');

      return {
        data: {
          type: 'network',
          period: { startDate, endDate },
          deviceCount: devices.length,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Network report generation failed: ${error.message}`);
    }
  },

  /**
   * Customer reports
   */
  async customerReport(ctx) {
    const { customerId, startDate, endDate } = ctx.query;

    try {
      const customers = customerId
        ? [await ctx.strapi.entityService.findOne('api::customer.customer', customerId)]
        : await ctx.strapi.entityService.findMany('api::customer.customer');

      return {
        data: {
          type: 'customer',
          customerCount: customers.length,
          period: { startDate, endDate },
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Customer report generation failed: ${error.message}`);
    }
  },

  /**
   * Financial reports
   */
  async financialReport(ctx) {
    const { startDate, endDate } = ctx.query;

    try {
      const invoices = await ctx.strapi.entityService.findMany('api::invoice.invoice', {
        filters: {
          createdAt: {
            $gte: startDate,
            $lte: endDate
          }
        }
      });

      const totalRevenue = invoices.reduce((sum, inv) => {
        const attrs = inv.attributes || inv;
        return sum + (parseFloat(attrs.amount) || 0);
      }, 0);

      return {
        data: {
          type: 'financial',
          period: { startDate, endDate },
          totalRevenue,
          invoiceCount: invoices.length,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Financial report generation failed: ${error.message}`);
    }
  },

  /**
   * Analytics dashboard data
   */
  async analyticsDashboard(ctx) {
    try {
      const [customers, devices, subscriptions, invoices] = await Promise.all([
        ctx.strapi.entityService.findMany('api::customer.customer'),
        ctx.strapi.entityService.findMany('api::device.device'),
        ctx.strapi.entityService.findMany('api::subscription.subscription'),
        ctx.strapi.entityService.findMany('api::invoice.invoice')
      ]);

      const totalRevenue = invoices.reduce((sum, inv) => {
        const attrs = inv.attributes || inv;
        return sum + (parseFloat(attrs.amount) || 0);
      }, 0);

      return {
        data: {
          stats: {
            customers: customers.length,
            devices: devices.length,
            subscriptions: subscriptions.length,
            invoices: invoices.length,
            totalRevenue
          },
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Analytics dashboard failed: ${error.message}`);
    }
  }
};

