import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::teryt.teryt', ({ strapi }) => ({
  async stats(ctx) {
    try {
      const stats = await strapi.service('api::teryt.teryt').getStats();
      ctx.body = { data: stats };
    } catch (err: any) {
      ctx.throw(500, err.message);
    }
  },

  async importTerc(ctx) {
    try {
      strapi.log.info('[TERYT] Starting TERC import...');
      const result = await strapi.service('api::teryt.teryt').importTerc();
      ctx.body = { data: result };
    } catch (err: any) {
      strapi.log.error('[TERYT] Import error: ' + err.message);
      ctx.throw(500, err.message);
    }
  },

  async clear(ctx) {
    try {
      const result = await strapi.service('api::teryt.teryt').clearAll();
      ctx.body = { data: result };
    } catch (err: any) {
      ctx.throw(500, err.message);
    }
  },

  async fixPermissions(ctx) {
    const locationTypes = [
      'location-state',
      'location-district',
      'location-borough',
      'location-city',
      'location-street'
    ];
    
    const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { type: 'public' }
    });
    
    if (!publicRole) return ctx.throw(404, 'Public role not found');
    
    for (const type of locationTypes) {
      for (const action of ['find', 'findOne', 'create', 'update']) {
        const permission = `api::${type}.${type}.${action}`;
        const exists = await strapi.db.query('plugin::users-permissions.permission').findOne({
          where: { action: permission, role: publicRole.id }
        });
        if (!exists) {
          await strapi.db.query('plugin::users-permissions.permission').create({
            data: { action: permission, role: publicRole.id }
          });
        }
      }
    }
    
    return { ok: true, message: 'Permissions fixed' };
  }
}));
