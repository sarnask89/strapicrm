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
  '0 2 1 * *': async () => {
    // Pierwszego dnia każdego miesiąca o 2:00: Aktualizuj słowniki GUS (TERC, SIMC, ULIC)
    try {
      strapi.log.info('Rozpoczynam automatyczną aktualizację i synchronizację słowników GUS...');
      
      // Krok 1: Pobierz pliki z GUS
      const downloadService = strapi.service('api::address-dictionaries.gus-downloader');
      if (downloadService) {
        const downloadResult = await downloadService.downloadAll(false);
        strapi.log.info('Pobieranie słowników zakończone:', {
          terc: downloadResult.results?.terc?.success || false,
          simc: downloadResult.results?.simc?.success || false,
          ulic: downloadResult.results?.ulic?.success || false,
        });
        
        // Krok 2: Synchronizuj z bazą danych (automatycznie wykonane w downloadService)
        // Można również wymusić synchronizację:
        const syncService = strapi.service('api::uke-dictionary.uke-dictionary-sync');
        if (syncService) {
          const syncResult = await syncService.syncAllFromFiles(false);
          strapi.log.info('Synchronizacja z bazą danych zakończona:', {
            terc: syncResult.results?.terc?.success || false,
            simc: syncResult.results?.simc?.success || false,
            ulic: syncResult.results?.ulic?.success || false,
          });
        }
      } else {
        strapi.log.warn('Serwis gus-downloader nie jest dostępny');
      }
    } catch (error) {
      strapi.log.error('Błąd podczas automatycznej aktualizacji słowników GUS:', error);
    }
  },
  
  '*/15 * * * *': async () => {
    // Co 15 minut: Zbierz dane o hostach z węzłów dostępowych
    try {
      strapi.log.info('[Host Monitoring] Starting scheduled collection from access nodes...');
      const hostTableService = require('../src/api/host-table-entry/services/host-table-service');
      const result = await hostTableService.collectFromAccessNodes();
      strapi.log.info(`[Host Monitoring] Completed. Processed ${result.nodesProcessed} nodes, ${result.devicesProcessed} devices.`);
    } catch (error) {
      strapi.log.error('[Host Monitoring] Error in scheduled collection:', error);
    }
  },
  '*/20 * * * *': async () => {
    // Co 20 minut: Sprawdź alerty związane z nagłymi zmianami liczby hostów
    try {
      strapi.log.info('[Host Alert] Starting scheduled alert check...');
      const alertService = require('../src/api/host-table-entry/services/host-alert-service');
      const result = await alertService.detectHostDrop({
        dropThresholdPercent: 30,
        dropThresholdAbsolute: 10,
        lookbackMinutes: 30,
      });
      
      if (result.alertsCount > 0) {
        strapi.log.warn(`[Host Alert] Detected ${result.alertsCount} alerts (${result.criticalCount} critical, ${result.warningCount} warnings)`);
      } else {
        strapi.log.info('[Host Alert] No alerts detected');
      }
    } catch (error) {
      strapi.log.error('[Host Alert] Error in scheduled alert check:', error);
    }
  }
};

