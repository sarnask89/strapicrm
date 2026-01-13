export default {
  /**
   * Monthly Invoice Generation
   * Runs at 00:00 on the 1st day of every month
   */
  '0 0 1 * *': async ({ strapi }) => {
    try {
      await (strapi.service('api::invoice.invoice') as any).generateMonthlyInvoices();
    } catch (err) {
      console.error('Cron job error: monthly invoice generation', err);
    }
  },
  
  /**
   * Daily check for testing (optional, can be removed)
   * Runs every day at 01:00
   */
  '0 1 * * *': async ({ strapi }) => {
    // Daily tasks here
  }
};
