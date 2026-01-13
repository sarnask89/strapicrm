'use strict';

/**
 * address-dictionaries router
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/address-dictionaries/voivodeships',
      handler: 'address-dictionaries.getVoivodeships',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/address-dictionaries/counties/:voivodeshipCode',
      handler: 'address-dictionaries.getCounties',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/address-dictionaries/municipalities/:countyCode',
      handler: 'address-dictionaries.getMunicipalities',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/address-dictionaries/localities/:municipalityCode',
      handler: 'address-dictionaries.getLocalities',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/address-dictionaries/streets/:simcCode',
      handler: 'address-dictionaries.getStreets',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/address-dictionaries/address-path',
      handler: 'address-dictionaries.getAddressPath',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/address-dictionaries/download/terc',
      handler: 'gus-downloader.downloadTerc',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/address-dictionaries/download/simc',
      handler: 'gus-downloader.downloadSimc',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/address-dictionaries/download/ulic',
      handler: 'gus-downloader.downloadUlic',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/address-dictionaries/download/all',
      handler: 'gus-downloader.downloadAll',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/address-dictionaries/download/check-updates',
      handler: 'gus-downloader.checkUpdates',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};

