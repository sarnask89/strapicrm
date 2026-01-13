'use strict';

/**
 * Controller do zarządzania automatycznym pobieraniem słowników GUS
 */

module.exports = ({ strapi }) => ({
  
  /**
   * Pobierz i zaktualizuj słownik TERC
   * POST /api/address-dictionaries/download/terc
   * Query: ?force=true (wymusza pobranie)
   */
  async downloadTerc(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::address-dictionaries.gus-downloader');
      const result = await service.downloadTerc(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Pobierz i zaktualizuj słownik SIMC
   * POST /api/address-dictionaries/download/simc
   */
  async downloadSimc(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::address-dictionaries.gus-downloader');
      const result = await service.downloadSimc(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Pobierz i zaktualizuj słownik ULIC
   * POST /api/address-dictionaries/download/ulic
   */
  async downloadUlic(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::address-dictionaries.gus-downloader');
      const result = await service.downloadUlic(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Pobierz wszystkie słowniki
   * POST /api/address-dictionaries/download/all
   */
  async downloadAll(ctx) {
    try {
      const forceUpdate = ctx.query.force === 'true';
      const service = strapi.service('api::address-dictionaries.gus-downloader');
      const result = await service.downloadAll(forceUpdate);
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Sprawdź dostępność aktualizacji
   * GET /api/address-dictionaries/download/check-updates
   */
  async checkUpdates(ctx) {
    try {
      const service = strapi.service('api::address-dictionaries.gus-downloader');
      const result = await service.checkForUpdates();
      
      ctx.body = {
        data: result,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },
});





