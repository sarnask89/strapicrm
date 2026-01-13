import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::invoice.invoice', ({ strapi }) => ({
  async generateMonthlyInvoices() {
    strapi.log.info('Running monthly invoice generation...');
    
    const subscriptions = await (strapi.entityService as any).findMany('api::subscription.subscription', {
      filters: {
        $and: [
          { startDate: { $lte: new Date().toISOString().split('T')[0] } },
          { $or: [
            { endDate: { $null: true } },
            { endDate: { $gte: new Date().toISOString().split('T')[0] } }
          ]}
        ]
      },
      populate: ['customer', 'tariff']
    });

    let generatedCount = 0;

    for (const sub of subscriptions) {
      try {
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        const startOfMonthStr = startOfMonth.toISOString().split('T')[0];

        const existing = await (strapi.entityService as any).findMany('api::invoice.invoice', {
          filters: {
            subscription: sub.id,
            issueDate: { $gte: startOfMonthStr }
          },
          limit: 1
        });

        if (existing.length === 0 && sub.customer) {
          const today = new Date();
          const dueDate = new Date();
          dueDate.setDate(today.getDate() + 14);

          const invoiceNumber = `INV-${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}-${sub.id}-${Math.floor(Math.random() * 1000)}`;

          await (strapi.entityService as any).create('api::invoice.invoice', {
            data: {
              invoiceNumber,
              amount: sub.price || (sub.tariff?.price) || 0,
              currency: sub.currency || 'PLN',
              issueDate: today.toISOString().split('T')[0],
              dueDate: dueDate.toISOString().split('T')[0],
              status: 'sent',
              totalAmount: sub.price || (sub.tariff?.price) || 0,
              customer: sub.customer.id,
              subscription: sub.id,
              items: [
                {
                  description: `Internet Service - ${sub.planName || sub.tariff?.name || 'Subscription'}`,
                  amount: sub.price || (sub.tariff?.price) || 0
                }
              ]
            },
          });
          generatedCount++;
        }
      } catch (err: any) {
        strapi.log.error(`Error generating invoice for subscription ${sub.id}: ${err.message}`);
      }
    }

    strapi.log.info(`Monthly invoice generation completed. Generated ${generatedCount} invoices.`);
    return { generatedCount };
  }
}));
