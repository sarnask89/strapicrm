import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::mikrotik-device.mikrotik-device', {
  config: {
    find: { policies: [] },
    findOne: { policies: [] },
    create: { policies: [] },
    update: { policies: [] },
    delete: { policies: [] },
  },
});

