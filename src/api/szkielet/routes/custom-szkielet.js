'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/szkielets/:id/export-uke',
      handler: 'szkielet.exportToUKE',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/szkielets/export-all-uke',
      handler: 'szkielet.exportAllToUKE',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/szkielets/validate-address',
      handler: 'szkielet.validateAddress',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/szkielets/geocode-address',
      handler: 'szkielet.geocodeAddress',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/szkielets/address-details',
      handler: 'szkielet.getAddressDetails',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    // Endpointy autouzupełniania dla pól adresowych
    {
      method: 'GET',
      path: '/szkielets/autocomplete/voivodeships',
      handler: 'szkielet.autocompleteVoivodeships',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/szkielets/autocomplete/counties',
      handler: 'szkielet.autocompleteCounties',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/szkielets/autocomplete/municipalities',
      handler: 'szkielet.autocompleteMunicipalities',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/szkielets/autocomplete/localities',
      handler: 'szkielet.autocompleteLocalities',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/szkielets/autocomplete/streets',
      handler: 'szkielet.autocompleteStreets',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/szkielets/autocomplete/address-hierarchy',
      handler: 'szkielet.getAddressHierarchy',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};

