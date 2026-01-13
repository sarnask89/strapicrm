'use strict';

/**
 * Address dictionaries controller
 */

module.exports = ({ strapi }) => ({
  
  /**
   * GET /api/address-dictionaries/voivodeships?q=query
   */
  async getVoivodeships(ctx) {
    try {
      const { q, useDatabase } = ctx.query;
      const service = strapi.service('api::address-dictionaries.address-dictionaries');
      // Domyślnie używaj bazy danych (true), chyba że jawnie wyłączone
      const useDb = useDatabase !== 'false';
      const voivodeships = await service.getVoivodeships(q || '', useDb);
      
      ctx.body = {
        data: voivodeships,
        meta: {
          count: voivodeships.length,
          source: useDb ? 'database' : 'file'
        }
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * GET /api/address-dictionaries/counties/:voivodeshipCode?q=query
   */
  async getCounties(ctx) {
    try {
      const { voivodeshipCode } = ctx.params;
      const { q, useDatabase } = ctx.query;
      
      if (!voivodeshipCode) {
        return ctx.badRequest('voivodeshipCode is required');
      }

      const service = strapi.service('api::address-dictionaries.address-dictionaries');
      const useDb = useDatabase !== 'false';
      const counties = await service.getCounties(voivodeshipCode, q || '', useDb);
      
      ctx.body = {
        data: counties,
        meta: {
          count: counties.length,
          source: useDb ? 'database' : 'file'
        }
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * GET /api/address-dictionaries/municipalities/:countyCode?q=query
   */
  async getMunicipalities(ctx) {
    try {
      const { countyCode } = ctx.params;
      const { q, useDatabase } = ctx.query;
      
      if (!countyCode) {
        return ctx.badRequest('countyCode is required');
      }

      const service = strapi.service('api::address-dictionaries.address-dictionaries');
      const useDb = useDatabase !== 'false';
      const municipalities = await service.getMunicipalities(countyCode, q || '', useDb);
      
      ctx.body = {
        data: municipalities,
        meta: {
          count: municipalities.length,
          source: useDb ? 'database' : 'file'
        }
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * GET /api/address-dictionaries/localities/:municipalityCode?q=query
   */
  async getLocalities(ctx) {
    try {
      const { municipalityCode } = ctx.params;
      const { q, useDatabase } = ctx.query;
      
      if (!municipalityCode) {
        return ctx.badRequest('municipalityCode is required');
      }

      const service = strapi.service('api::address-dictionaries.address-dictionaries');
      const useDb = useDatabase !== 'false';
      const localities = await service.getLocalities(municipalityCode, q || '', useDb);
      
      ctx.body = {
        data: localities,
        meta: {
          count: localities.length,
          source: useDb ? 'database' : 'file'
        }
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * GET /api/address-dictionaries/streets/:simcCode?q=query
   */
  async getStreets(ctx) {
    try {
      const { simcCode } = ctx.params;
      const { q, useDatabase } = ctx.query;
      
      if (!simcCode) {
        return ctx.badRequest('simcCode is required');
      }

      const service = strapi.service('api::address-dictionaries.address-dictionaries');
      const useDb = useDatabase !== 'false';
      const streets = await service.getStreets(simcCode, q || '', useDb);
      
      ctx.body = {
        data: streets,
        meta: {
          count: streets.length,
          source: useDb ? 'database' : 'file'
        }
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * GET /api/address-dictionaries/address-path?terc=xxx&simc=xxx&ulic=xxx
   * Zwraca pełną ścieżkę adresową
   */
  async getAddressPath(ctx) {
    try {
      const { terc, simc, ulic, useDatabase } = ctx.query;
      
      const service = strapi.service('api::address-dictionaries.address-dictionaries');
      const useDb = useDatabase !== 'false';
      const path = await service.getAddressPath(terc, simc, ulic, useDb);
      
      ctx.body = {
        data: path,
        meta: {
          source: useDb ? 'database' : 'file'
        }
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  }
});

