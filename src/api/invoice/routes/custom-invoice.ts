export default {
  routes: [
    {
      method: 'GET',
      path: '/invoices/generate-monthly',
      handler: 'api::invoice.invoice.generateMonthly',
      config: { auth: false },
    }
  ],
};
