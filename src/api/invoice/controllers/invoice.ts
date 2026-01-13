import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::invoice.invoice', ({ strapi }) => ({
  async generateMonthly(ctx) {
    try {
      const result = await (strapi.service('api::invoice.invoice') as any).generateMonthlyInvoices();
      ctx.body = result;
    } catch (err: any) {
      ctx.body = { error: err.message };
      ctx.status = 500;
    }
  }
}));
