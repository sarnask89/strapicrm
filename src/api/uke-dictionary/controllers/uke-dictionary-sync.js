'use strict';

/**
 * Controller do zarządzania synchronizacją słowników UKE
 */

module.exports = ({ strapi }) => ({
  
  /**
   * Synchronizuj TERC z pliku do bazy danych
   * POST /api/uke-dictionary/sync/terc
   */
  async syncTerc(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::uke-dictionary.uke-dictionary-sync');
      const result = await service.syncTercFromFile(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Synchronizuj SIMC z pliku do bazy danych
   * POST /api/uke-dictionary/sync/simc
   */
  async syncSimc(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::uke-dictionary.uke-dictionary-sync');
      const result = await service.syncSimcFromFile(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Synchronizuj ULIC z pliku do bazy danych
   * POST /api/uke-dictionary/sync/ulic
   */
  async syncUlic(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::uke-dictionary.uke-dictionary-sync');
      const result = await service.syncUlicFromFile(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Synchronizuj wszystkie słowniki
   * POST /api/uke-dictionary/sync/all
   */
  async syncAll(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::uke-dictionary.uke-dictionary-sync');
      const result = await service.syncAllFromFiles(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Pobierz statystyki słowników
   * GET /api/uke-dictionary/stats
   */
  async getStats(ctx) {
    try {
      const service = strapi.service('api::uke-dictionary.uke-dictionary-sync');
      const stats = await service.getDictionaryStats();
      
      ctx.body = {
        data: stats,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },
});





