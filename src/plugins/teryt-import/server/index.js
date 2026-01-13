'use strict';

const controllers = require('./controllers/teryt-controller');
const routes = require('./routes');
const services = require('./services/teryt-service');

module.exports = {
  controllers: {
    terytController: controllers,
  },
  routes,
  services: {
    terytService: services,
  },
};
