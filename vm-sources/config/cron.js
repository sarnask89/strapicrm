module.exports = {
  '0 0 * * *': async () => {
    // Codziennie o północy: Generuj faktury cykliczne
    const subscriptions = await strapi.entityService.findMany('api::subscription.subscription', {
      filters: { status: 'active' },
      populate: ['customer']
    });

    const customers = await strapi.entityService.findMany('api::customer.customer');
    const billingService = require('../api/invoice/services/billing-service');
    const invoices = await billingService.generateRecurringInvoices(subscriptions, customers);

    // Zapisz faktury
    for (const invoice of invoices) {
      await strapi.entityService.create('api::invoice.invoice', { data: invoice });
    }
  },
  '0 */6 * * *': async () => {
    // Co 6 godzin: Sprawdź status urządzeń
    const devices = await strapi.entityService.findMany('api::device.device', {
      populate: ['mikrotikDevice']
    });

    const monitoringService = require('../api/device/services/monitoring-service');
    for (const device of devices) {
      const deviceConfig = device.mikrotikDevice ? {
        host: device.mikrotikDevice.ipAddress,
        username: device.mikrotikDevice.username,
        password: device.mikrotikDevice.password
      } : {};

      await monitoringService.checkDeviceStatus(device, deviceConfig);
    }
  },
  '0 9 * * *': async () => {
    // Codziennie o 9:00: Wyślij przypomnienia o płatnościach
    const invoices = await strapi.entityService.findMany('api::invoice.invoice', {
      filters: {
        status: 'sent',
        dueDate: { $lt: new Date() }
      },
      populate: ['customer']
    });

    const notificationService = require('../api/notification/services/notification-service');
    for (const invoice of invoices) {
      await notificationService.sendPaymentReminder(invoice.customer, invoice);
    }
  },
};
