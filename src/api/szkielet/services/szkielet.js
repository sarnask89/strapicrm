'use strict';

/**
 * szkielet service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::szkielet.szkielet', ({ strapi }) => ({
  
  /**
   * Walidacja danych przed zapisem - sprawdzenie wymaganych pól dla UKE
   */
  async validateUKERequirements(data) {
    const errors = [];
    const warnings = [];

    // TERC jest wymagany
    if (!data.terc) {
      errors.push('TERC jest wymagany');
    } else if (data.terc.length !== 7 && data.terc.length !== 4 && data.terc.length !== 2) {
      errors.push('TERC musi mieć 2, 4 lub 7 cyfr');
    } else {
      // Sprawdź czy TERC istnieje w słowniku
      try {
        const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
        const tercData = await addressDictService.loadTercDictionary();
        const tercExists = tercData.some(item => item.code === data.terc);
        
        if (!tercExists) {
          warnings.push('Kod TERC nie został znaleziony w słowniku - upewnij się, że jest prawidłowy');
        }
      } catch (error) {
        strapi.log.warn('Nie można zweryfikować TERC w słowniku:', error.message);
      }
    }

    // SIMC - sprawdź czy istnieje dla danego TERC
    if (data.simc && data.terc) {
      try {
        const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
        const simcData = await addressDictService.loadSimcDictionary();
        const simcExists = simcData.some(item => item.code === data.simc && item.terc === data.terc);
        
        if (!simcExists) {
          warnings.push('Kod SIMC nie został znaleziony dla podanego TERC');
        }
      } catch (error) {
        strapi.log.warn('Nie można zweryfikować SIMC w słowniku:', error.message);
      }
    }

    // ULIC - sprawdź czy istnieje dla danego SIMC
    if (data.ulic && data.simc) {
      try {
        const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
        const ulicData = await addressDictService.loadUlicDictionary();
        const ulicExists = ulicData.some(item => item.code === data.ulic && item.simc === data.simc);
        
        if (!ulicExists) {
          warnings.push('Kod ULIC nie został znaleziony dla podanego SIMC');
        }
      } catch (error) {
        strapi.log.warn('Nie można zweryfikować ULIC w słowniku:', error.message);
      }
    }

    // Współrzędne geograficzne są zalecane (ale nie wymagane na etapie walidacji)
    if (!data.latitude || !data.longitude) {
      warnings.push('Współrzędne geograficzne (latitude, longitude) są zalecane dla sprawozdań UKE');
    } else {
      // Walidacja zakresu współrzędnych dla Polski
      if (data.latitude < 49 || data.latitude > 55 || data.longitude < 14 || data.longitude > 25) {
        warnings.push('Współrzędne geograficzne wydają się być poza granicami Polski');
      }
    }

    // Typ urządzenia i technologia są wymagane
    if (!data.typUrzadzenia) {
      errors.push('Typ urządzenia jest wymagany');
    }

    if (!data.technologia) {
      errors.push('Technologia jest wymagana');
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  },

  /**
   * Pobierz statystyki urządzeń szkieletowych
   */
  async getStatistics() {
    const total = await strapi.entityService.count('api::szkielet.szkielet');
    
    const byStatus = await strapi.entityService.count('api::szkielet.szkielet', {
      groupBy: ['statusOperacyjny'],
    });

    const byTechnologia = await strapi.entityService.count('api::szkielet.szkielet', {
      groupBy: ['technologia'],
    });

    const byTyp = await strapi.entityService.count('api::szkielet.szkielet', {
      groupBy: ['typUrzadzenia'],
    });

    const wymagajaceAktualizacji = await strapi.entityService.count('api::szkielet.szkielet', {
      filters: {
        statusZgloszeniaUKE: {
          $in: ['wymaga_aktualizacji', 'nie_zgloszone'],
        },
      },
    });

    return {
      total,
      byStatus,
      byTechnologia,
      byTyp,
      wymagajaceAktualizacji,
    };
  },
}));

