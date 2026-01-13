'use strict';

/**
 * uke-dictionary routes
 */

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/uke-dictionary/sync/terc',
      handler: 'uke-dictionary-sync.syncTerc',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/uke-dictionary/sync/simc',
      handler: 'uke-dictionary-sync.syncSimc',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/uke-dictionary/sync/ulic',
      handler: 'uke-dictionary-sync.syncUlic',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/uke-dictionary/sync/all',
      handler: 'uke-dictionary-sync.syncAll',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/uke-dictionary/stats',
      handler: 'uke-dictionary-sync.getStats',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};





