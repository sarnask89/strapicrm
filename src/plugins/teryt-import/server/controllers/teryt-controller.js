'use strict';

module.exports = ({ strapi }) => ({
  /**
   * Get current TERYT statistics
   */
  async getStats(ctx) {
    try {
      const stats = await strapi.plugin('teryt-import').service('terytService').getStats();
      ctx.body = { data: stats };
    } catch (error) {
      ctx.throw(500, error.message);
    }
  },

  /**
   * Import TERC data (states, districts, boroughs)
   */
  async importTerc(ctx) {
    try {
      strapi.log.info('[TERYT] Starting TERC import...');
      const service = strapi.plugin('teryt-import').service('terytService');
      
      // DIAGNOSTIC LOGS
      strapi.log.info(`[TERYT] Content-Type: ${ctx.get('content-type')}`);
      
      const files = ctx.request.files || ctx.files;
      const body = ctx.request.body;
      
      strapi.log.info(`[TERYT] request.files keys: ${JSON.stringify(Object.keys(files || {}))}`);
      strapi.log.info(`[TERYT] request.body keys: ${JSON.stringify(Object.keys(body || {}))}`);
      
      // Try to find the file in multiple places
      let file = files?.file || files?.['files.file'] || body?.files?.file;
      if (Array.isArray(file)) file = file[0];

      if (file) {
        strapi.log.info(`[TERYT] Found file: ${file.name || file.originalFilename || 'unknown'} at ${file.path || file.filepath}`);
        const result = await service.importFromFile('TERC', file.path || file.filepath);
        ctx.body = { data: result, source: 'file' };
      } else {
        // Download from GUS
        strapi.log.info('[TERYT] No file detected in request, attempting download from GUS...');
        const xmlData = await service.downloadTerytFile('TERC');
        const result = await service.importTerc(xmlData);
        ctx.body = { data: result, source: 'gus' };
      }
    } catch (error) {
      strapi.log.error(`[TERYT] TERC import error: ${error.message}`);
      ctx.throw(500, error.message);
    }
  },

  /**
   * Import SIMC data (cities/localities)
   */
  async importSimc(ctx) {
    try {
      strapi.log.info('[TERYT] Starting SIMC import...');
      const service = strapi.plugin('teryt-import').service('terytService');
      
      const files = ctx.request.files || ctx.files;
      const body = ctx.request.body;
      
      let file = files?.file || files?.['files.file'] || body?.files?.file;
      if (Array.isArray(file)) file = file[0];
      
      if (file) {
        strapi.log.info(`[TERYT] Processing uploaded file: ${file.name || file.originalFilename || 'unknown'}`);
        const result = await service.importFromFile('SIMC', file.path || file.filepath);
        ctx.body = { data: result, source: 'file' };
      } else {
        const xmlData = await service.downloadTerytFile('SIMC');
        const result = await service.importSimc(xmlData);
        ctx.body = { data: result, source: 'gus' };
      }
    } catch (error) {
      strapi.log.error(`[TERYT] SIMC import error: ${error.message}`);
      ctx.throw(500, error.message);
    }
  },

  /**
   * Import ULIC data (streets)
   */
  async importUlic(ctx) {
    try {
      strapi.log.info('[TERYT] Starting ULIC import...');
      const service = strapi.plugin('teryt-import').service('terytService');
      
      const files = ctx.request.files || ctx.files;
      const body = ctx.request.body;
      
      let file = files?.file || files?.['files.file'] || body?.files?.file;
      if (Array.isArray(file)) file = file[0];
      
      if (file) {
        strapi.log.info(`[TERYT] Processing uploaded file: ${file.name || file.originalFilename || 'unknown'}`);
        const result = await service.importFromFile('ULIC', file.path || file.filepath);
        ctx.body = { data: result, source: 'file' };
      } else {
        const xmlData = await service.downloadTerytFile('ULIC');
        const result = await service.importUlic(xmlData);
        ctx.body = { data: result, source: 'gus' };
      }
    } catch (error) {
      strapi.log.error(`[TERYT] ULIC import error: ${error.message}`);
      ctx.throw(500, error.message);
    }
  },

  /**
   * Import all TERYT data
   */
  async importAll(ctx) {
    try {
      strapi.log.info('[TERYT] Starting full import...');
      const service = strapi.plugin('teryt-import').service('terytService');
      const result = await service.importAll();
      ctx.body = { data: result };
    } catch (error) {
      strapi.log.error(`[TERYT] Full import error: ${error.message}`);
      ctx.throw(500, error.message);
    }
  },

  /**
   * Clear all TERYT data
   */
  async clearAll(ctx) {
    try {
      strapi.log.info('[TERYT] Clearing all TERYT data...');
      
      // Delete in reverse order (due to relations)
      await strapi.db.query('api::location-street.location-street').deleteMany({});
      await strapi.db.query('api::location-city.location-city').deleteMany({});
      await strapi.db.query('api::location-borough.location-borough').deleteMany({});
      await strapi.db.query('api::location-district.location-district').deleteMany({});
                  await strapi.db.query('api::location-state.location-state').deleteMany({});
                  
                  ctx.body = { data: { message: 'All TERYT data cleared' } };
                } catch (error) {
                  strapi.log.error(`[TERYT] Clear error: ${error.message}`);
                  ctx.throw(500, error.message);
                }
              },

              /**
               * Run Python Import Script
               */
              async runPython(ctx) {
                try {
                  const { type, district } = ctx.request.body;
                  const files = ctx.request.files || ctx.files;
                  let file = files?.file || files?.['files.file'];
                  if (Array.isArray(file)) file = file[0];
                  
                  strapi.log.info(`[TERYT] Running python import for type: ${type}, district: ${district}`);
                  
                  const service = strapi.plugin('teryt-import').service('terytService');
                  const result = await service.runPythonImport(type, district, file?.path);
                  
                  ctx.body = { data: result };
                } catch (error) {
                  strapi.log.error(`[TERYT] Python run error: ${error.message}`);
                  ctx.throw(500, error.message);
                }
              },
            });
