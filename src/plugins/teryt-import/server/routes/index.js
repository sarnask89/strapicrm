'use strict';

module.exports = [
  {
    method: 'GET',
    path: '/stats',
    handler: 'terytController.getStats',
    config: {
      policies: [],
      auth: false, // Set to 'admin::isAuthenticatedAdmin' for production
    },
  },
  {
    method: 'POST',
    path: '/import/terc',
    handler: 'terytController.importTerc',
    config: {
      policies: [],
      auth: false,
    },
  },
  {
    method: 'POST',
    path: '/import/simc',
    handler: 'terytController.importSimc',
    config: {
      policies: [],
      auth: false,
    },
  },
  {
    method: 'POST',
    path: '/import/ulic',
    handler: 'terytController.importUlic',
    config: {
      policies: [],
      auth: false,
    },
  },
  {
    method: 'POST',
    path: '/import/all',
    handler: 'terytController.importAll',
    config: {
      policies: [],
      auth: false,
    },
  },
  {
    method: 'DELETE',
    path: '/clear',
    handler: 'terytController.clearAll',
    config: {
      policies: [],
      auth: false,
    },
  },
  {
    method: 'POST',
    path: '/run-python',
    handler: 'terytController.runPython',
    config: {
      policies: [],
      auth: false,
    },
  },
];
