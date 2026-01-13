'use strict';

/**
 * szkielet controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::szkielet.szkielet', ({ strapi }) => ({
  
  /**
   * Nadpisanie metody create - dodanie walidacji i automatycznego mapowania adresów
   */
  async create(ctx) {
    const { data } = ctx.request.body;
    
    // Walidacja danych UKE
    const szkieletService = strapi.service('api::szkielet.szkielet');
    const validation = await szkieletService.validateUKERequirements(data);
    
    if (!validation.valid) {
      return ctx.badRequest('Validation error', {
        errors: validation.errors,
      });
    }

    // Automatyczne wypełnienie adresu na podstawie kodów (używając bazy danych)
    if (data.terc || data.simc || data.ulic) {
      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(
        data.terc,
        data.simc || null,
        data.ulic || null,
        true // użyj bazy danych
      );

      // Uzupełnij adres tekstowy jeśli nie został podany
      if (!data.adresTekstowy && addressPath) {
        const addressParts = [];
        if (addressPath.street) addressParts.push(addressPath.street);
        if (data.numerBudynku) addressParts.push(data.numerBudynku);
        if (data.numerLokalu) addressParts.push(`/${data.numerLokalu}`);
        if (addressPath.locality) addressParts.push(addressParts.length > 0 ? `, ${addressPath.locality}` : addressPath.locality);
        if (data.postalCode) addressParts.push(data.postalCode);
        
        data.adresTekstowy = addressParts.join(' ').trim();
      }
    }

    // Wywołaj standardową metodę create
    const response = await super.create(ctx);
    return response;
  },

  /**
   * Nadpisanie metody update - dodanie walidacji i automatycznego mapowania adresów
   */
  async update(ctx) {
    const { data } = ctx.request.body;
    
    // Walidacja danych UKE (jeśli TERC jest aktualizowany)
    if (data.terc) {
      const szkieletService = strapi.service('api::szkielet.szkielet');
      const validation = await szkieletService.validateUKERequirements(data);
      
      if (!validation.valid) {
        return ctx.badRequest('Validation error', {
          errors: validation.errors,
        });
      }
    }

    // Automatyczne wypełnienie adresu na podstawie kodów (używając bazy danych)
    if (data.terc || data.simc || data.ulic) {
      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(
        data.terc,
        data.simc || null,
        data.ulic || null,
        true // użyj bazy danych
      );

      // Uzupełnij adres tekstowy jeśli nie został podany
      if (!data.adresTekstowy && addressPath) {
        const addressParts = [];
        if (addressPath.street) addressParts.push(addressPath.street);
        if (data.numerBudynku) addressParts.push(data.numerBudynku);
        if (data.numerLokalu) addressParts.push(`/${data.numerLokalu}`);
        if (addressPath.locality) addressParts.push(addressParts.length > 0 ? `, ${addressPath.locality}` : addressPath.locality);
        if (data.postalCode) addressParts.push(data.postalCode);
        
        data.adresTekstowy = addressParts.join(' ').trim();
      }
    }

    // Wywołaj standardową metodę update
    const response = await super.update(ctx);
    return response;
  },

  /**
   * Endpoint do walidacji adresu przed zapisem
   */
  async validateAddress(ctx) {
    try {
      const { terc, simc, ulic } = ctx.request.body;
      
      if (!terc) {
        return ctx.badRequest('TERC jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(terc, simc || null, ulic || null, true); // użyj bazy danych

      // Walidacja czy kod TERC istnieje
      const tercData = await addressDictService.loadTercDictionary();
      const tercExists = tercData.some(item => item.code === terc);
      
      if (!tercExists) {
        return ctx.badRequest('Nieprawidłowy kod TERC');
      }

      // Walidacja SIMC jeśli podano
      let simcExists = true;
      if (simc) {
        const simcData = await addressDictService.loadSimcDictionary();
        simcExists = simcData.some(item => item.code === simc && item.terc === terc);
        
        if (!simcExists) {
          return ctx.badRequest('Nieprawidłowy kod SIMC dla podanego TERC');
        }
      }

      // Walidacja ULIC jeśli podano
      let ulicExists = true;
      if (ulic && simc) {
        const ulicData = await addressDictService.loadUlicDictionary();
        ulicExists = ulicData.some(item => item.code === ulic && item.simc === simc);
        
        if (!ulicExists) {
          return ctx.badRequest('Nieprawidłowy kod ULIC dla podanego SIMC');
        }
      }

      ctx.body = {
        data: {
          valid: true,
          addressPath,
          message: 'Adres został zweryfikowany',
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Endpoint do geokodowania adresu (na podstawie kodów TERC/SIMC/ULIC)
   */
  async geocodeAddress(ctx) {
    try {
      const { terc, simc, ulic, numerBudynku } = ctx.request.body;
      
      if (!terc) {
        return ctx.badRequest('TERC jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(terc, simc || null, ulic || null, true); // użyj bazy danych

      // Tutaj można dodać integrację z zewnętrznym API geokodowania
      // Na razie zwracamy informacje o adresie
      ctx.body = {
        data: {
          addressPath,
          message: 'Użyj zewnętrznego serwisu geokodowania do uzyskania współrzędnych',
          note: 'Można użyć API Google Maps, OpenStreetMap Nominatim, lub innych',
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Endpoint do pobrania pełnych danych adresowych na podstawie kodów
   */
  async getAddressDetails(ctx) {
    try {
      const { terc, simc, ulic } = ctx.query;
      
      if (!terc) {
        return ctx.badRequest('TERC jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(terc, simc || null, ulic || null, true); // użyj bazy danych

      ctx.body = {
        data: addressPath,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz województwa (sugestie)
   * GET /api/szkielets/autocomplete/voivodeships?q=query
   */
  async autocompleteVoivodeships(ctx) {
    try {
      const { q } = ctx.query;
      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const voivodeships = await addressDictService.getVoivodeships(q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: voivodeships.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          type: item.type,
        })),
        meta: {
          count: voivodeships.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz powiaty dla województwa
   * GET /api/szkielets/autocomplete/counties?voivodeshipCode=02&q=query
   */
  async autocompleteCounties(ctx) {
    try {
      const { voivodeshipCode, q } = ctx.query;
      
      if (!voivodeshipCode) {
        return ctx.badRequest('voivodeshipCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const counties = await addressDictService.getCounties(voivodeshipCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: counties.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          voivodeshipCode: item.voivodeshipCode,
          type: item.type,
        })),
        meta: {
          count: counties.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz gminy dla powiatu
   * GET /api/szkielets/autocomplete/municipalities?countyCode=0201&q=query
   */
  async autocompleteMunicipalities(ctx) {
    try {
      const { countyCode, q } = ctx.query;
      
      if (!countyCode) {
        return ctx.badRequest('countyCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const municipalities = await addressDictService.getMunicipalities(countyCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: municipalities.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          voivodeshipCode: item.voivodeshipCode,
          countyCode: item.countyCode,
          type: item.type,
        })),
        meta: {
          count: municipalities.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz miejscowości dla gminy
   * GET /api/szkielets/autocomplete/localities?municipalityCode=0201011&q=query
   */
  async autocompleteLocalities(ctx) {
    try {
      const { municipalityCode, q } = ctx.query;
      
      if (!municipalityCode) {
        return ctx.badRequest('municipalityCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const localities = await addressDictService.getLocalities(municipalityCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: localities.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          terc: item.terc,
          type: item.type,
        })),
        meta: {
          count: localities.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz ulice dla miejscowości
   * GET /api/szkielets/autocomplete/streets?simcCode=0123456&q=query
   */
  async autocompleteStreets(ctx) {
    try {
      const { simcCode, q } = ctx.query;
      
      if (!simcCode) {
        return ctx.badRequest('simcCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const streets = await addressDictService.getStreets(simcCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: streets.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          simc: item.simc,
          type: item.type,
        })),
        meta: {
          count: streets.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz pełną hierarchię adresową z sugestiami
   * GET /api/szkielets/autocomplete/address-hierarchy?terc=0201011&simc=0123456&ulic=0987654
   */
  async getAddressHierarchy(ctx) {
    try {
      const { terc, simc, ulic } = ctx.query;
      
      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(terc || null, simc || null, ulic || null, true);
      
      // Pobierz sugestie dla każdego poziomu hierarchii
      let voivodeships = [];
      let counties = [];
      let municipalities = [];
      let localities = [];
      let streets = [];
      
      if (terc) {
        const tercCode = terc.toString();
        
        if (tercCode.length >= 2) {
          // Pobierz wszystkie województwa
          voivodeships = await addressDictService.getVoivodeships('', true);
          const voivodeshipCode = tercCode.substring(0, 2);
          
          if (tercCode.length >= 4) {
            // Pobierz powiaty dla województwa
            counties = await addressDictService.getCounties(voivodeshipCode, '', true);
            const countyCode = tercCode.substring(0, 4);
            
            if (tercCode.length >= 7) {
              // Pobierz gminy dla powiatu
              municipalities = await addressDictService.getMunicipalities(countyCode, '', true);
              
              if (simc) {
                // Pobierz miejscowości dla gminy
                localities = await addressDictService.getLocalities(terc, '', true);
                
                if (ulic) {
                  // Pobierz ulice dla miejscowości
                  streets = await addressDictService.getStreets(simc, '', true);
                }
              }
            }
          }
        }
      } else {
        // Jeśli nie ma TERC, pobierz tylko województwa
        voivodeships = await addressDictService.getVoivodeships('', true);
      }
      
      ctx.body = {
        data: {
          addressPath,
          suggestions: {
            voivodeships: voivodeships.map(item => ({ value: item.code, label: item.name })),
            counties: counties.map(item => ({ value: item.code, label: item.name })),
            municipalities: municipalities.map(item => ({ value: item.code, label: item.name })),
            localities: localities.map(item => ({ value: item.code, label: item.name })),
            streets: streets.map(item => ({ value: item.code, label: item.name })),
          },
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz województwa (sugestie)
   * GET /api/szkielets/autocomplete/voivodeships?q=query
   */
  async autocompleteVoivodeships(ctx) {
    try {
      const { q } = ctx.query;
      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const voivodeships = await addressDictService.getVoivodeships(q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: voivodeships.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          type: item.type,
        })),
        meta: {
          count: voivodeships.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz powiaty dla województwa
   * GET /api/szkielets/autocomplete/counties?voivodeshipCode=02&q=query
   */
  async autocompleteCounties(ctx) {
    try {
      const { voivodeshipCode, q } = ctx.query;
      
      if (!voivodeshipCode) {
        return ctx.badRequest('voivodeshipCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const counties = await addressDictService.getCounties(voivodeshipCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: counties.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          voivodeshipCode: item.voivodeshipCode,
          type: item.type,
        })),
        meta: {
          count: counties.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz gminy dla powiatu
   * GET /api/szkielets/autocomplete/municipalities?countyCode=0201&q=query
   */
  async autocompleteMunicipalities(ctx) {
    try {
      const { countyCode, q } = ctx.query;
      
      if (!countyCode) {
        return ctx.badRequest('countyCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const municipalities = await addressDictService.getMunicipalities(countyCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: municipalities.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          voivodeshipCode: item.voivodeshipCode,
          countyCode: item.countyCode,
          type: item.type,
        })),
        meta: {
          count: municipalities.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz miejscowości dla gminy
   * GET /api/szkielets/autocomplete/localities?municipalityCode=0201011&q=query
   */
  async autocompleteLocalities(ctx) {
    try {
      const { municipalityCode, q } = ctx.query;
      
      if (!municipalityCode) {
        return ctx.badRequest('municipalityCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const localities = await addressDictService.getLocalities(municipalityCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: localities.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          terc: item.terc,
          type: item.type,
        })),
        meta: {
          count: localities.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz ulice dla miejscowości
   * GET /api/szkielets/autocomplete/streets?simcCode=0123456&q=query
   */
  async autocompleteStreets(ctx) {
    try {
      const { simcCode, q } = ctx.query;
      
      if (!simcCode) {
        return ctx.badRequest('simcCode jest wymagany');
      }

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const streets = await addressDictService.getStreets(simcCode, q || '', true); // użyj bazy danych
      
      ctx.body = {
        data: streets.map(item => ({
          value: item.code,
          label: item.name,
          code: item.code,
          name: item.name,
          simc: item.simc,
          type: item.type,
        })),
        meta: {
          count: streets.length,
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Autouzupełnianie - Pobierz pełną hierarchię adresową
   * GET /api/szkielets/autocomplete/address-hierarchy?terc=0201011&simc=0123456&ulic=0987654
   */
  async getAddressHierarchy(ctx) {
    try {
      const { terc, simc, ulic } = ctx.query;
      
      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(terc || null, simc || null, ulic || null, true);
      
      // Pobierz pełne dane dla każdego poziomu
      let voivodeships = [];
      let counties = [];
      let municipalities = [];
      let localities = [];
      let streets = [];
      
      if (terc) {
        const tercCode = terc.toString();
        
        if (tercCode.length >= 2) {
          // Pobierz województwo
          voivodeships = await addressDictService.getVoivodeships('', true);
          const voivodeshipCode = tercCode.substring(0, 2);
          
          if (tercCode.length >= 4) {
            // Pobierz powiaty
            counties = await addressDictService.getCounties(voivodeshipCode, '', true);
            const countyCode = tercCode.substring(0, 4);
            
            if (tercCode.length >= 7) {
              // Pobierz gminy
              municipalities = await addressDictService.getMunicipalities(countyCode, '', true);
              
              if (simc) {
                // Pobierz miejscowości
                localities = await addressDictService.getLocalities(terc, '', true);
                
                if (ulic) {
                  // Pobierz ulice
                  streets = await addressDictService.getStreets(simc, '', true);
                }
              }
            }
          }
        }
      }
      
      ctx.body = {
        data: {
          addressPath,
          suggestions: {
            voivodeships: voivodeships.map(item => ({ value: item.code, label: item.name })),
            counties: counties.map(item => ({ value: item.code, label: item.name })),
            municipalities: municipalities.map(item => ({ value: item.code, label: item.name })),
            localities: localities.map(item => ({ value: item.code, label: item.name })),
            streets: streets.map(item => ({ value: item.code, label: item.name })),
          },
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Eksport danych do formatu UKE PIT
   */
  async exportToUKE(ctx) {
    try {
      const { id } = ctx.params;
      
      const entity = await strapi.entityService.findOne('api::szkielet.szkielet', id, {
        populate: '*',
      });

      if (!entity) {
        return ctx.notFound('Urządzenie nie znalezione');
      }

      // Pobierz ścieżkę adresową na podstawie kodów TERC/SIMC/ULIC (używając bazy danych)
      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      const addressPath = await addressDictService.getAddressPath(
        entity.terc,
        entity.simc || null,
        entity.ulic || null,
        true // użyj bazy danych
      );

      // Przygotuj dane w formacie zgodnym z wymaganiami UKE PIT
      const ukeData = {
        identyfikatorUrzadzenia: entity.identyfikatorUrzadzenia,
        nazwaUrzadzenia: entity.nazwaUrzadzenia,
        typUrzadzenia: entity.typUrzadzenia,
        technologia: entity.technologia,
        lokalizacja: {
          terc: entity.terc,
          simc: entity.simc || null,
          ulic: entity.ulic || null,
          adresTekstowy: entity.adresTekstowy || '',
          numerBudynku: entity.numerBudynku || '',
          numerLokalu: entity.numerLokalu || '',
          wojewodztwo: addressPath.voivodeship || '',
          powiat: addressPath.county || '',
          gmina: addressPath.municipality || '',
          miejscowosc: addressPath.locality || '',
          ulica: addressPath.street || '',
        },
        wspolrzedne: {
          latitude: entity.latitude || null,
          longitude: entity.longitude || null,
          wysokoscNpm: entity.wysokoscNpm || null,
        },
        parametryTechniczne: {
          producent: entity.producent || '',
          model: entity.model || '',
          numerSeryjny: entity.numerSeryjny || '',
          ipAddress: entity.ipAddress || '',
          ipv6Address: entity.ipv6Address || '',
          liczbaPortow: entity.liczbaPortow || 0,
          liczbaPortowWolnych: entity.liczbaPortowWolnych || 0,
          liczbaPortowZajetych: entity.liczbaPortowZajetych || 0,
          pasmoMaksymalne: entity.pasmoMaksymalne || 0,
          pasmoObecnieWykorzystywane: entity.pasmoObecnieWykorzystywane || 0,
        },
        status: {
          statusOperacyjny: entity.statusOperacyjny,
          dataInstalacji: entity.dataInstalacji || null,
          dataOstatniejAktualizacji: entity.dataOstatniejAktualizacji || null,
        },
        informacjeUKE: {
          statusZgloszenia: entity.statusZgloszeniaUKE || 'nie_zgloszone',
          dataZgloszenia: entity.dataZgloszeniaUKE || null,
          numerZgloszenia: entity.numerZgloszeniaUKE || null,
          idWPIT: entity.idWPIT || null,
        },
        typBudynku: entity.typBudynku || null,
        wlasnoscObiektu: entity.wlasnoscObiektu || null,
        wlascielObiektu: entity.wlascielObiektu || null,
        notatki: entity.notatki || '',
        dataEksportu: new Date().toISOString(),
      };

      // Zaktualizuj pole danych do eksportu
      await strapi.entityService.update('api::szkielet.szkielet', id, {
        data: {
          daneDoEksportuUKE: ukeData,
          ostatniaAktualizacjaPIT: new Date(),
        },
      });

      ctx.body = {
        data: ukeData,
        message: 'Dane wyeksportowane do formatu UKE',
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  /**
   * Eksport wszystkich urządzeń do formatu UKE
   */
  async exportAllToUKE(ctx) {
    try {
      const entities = await strapi.entityService.findMany('api::szkielet.szkielet', {
        filters: {
          statusOperacyjny: {
            $in: ['czynne', 'w_budowie'],
          },
        },
        populate: '*',
      });

      const addressDictService = strapi.service('api::address-dictionaries.address-dictionaries');
      
      const ukeData = await Promise.all(
        entities.map(async (entity) => {
          const addressPath = await addressDictService.getAddressPath(
            entity.terc,
            entity.simc || null,
            entity.ulic || null,
            true // użyj bazy danych
          );

          return {
            identyfikatorUrzadzenia: entity.identyfikatorUrzadzenia,
            nazwaUrzadzenia: entity.nazwaUrzadzenia,
            typUrzadzenia: entity.typUrzadzenia,
            technologia: entity.technologia,
            lokalizacja: {
              terc: entity.terc,
              simc: entity.simc || null,
              ulic: entity.ulic || null,
              adresTekstowy: entity.adresTekstowy || '',
              numerBudynku: entity.numerBudynku || '',
              numerLokalu: entity.numerLokalu || '',
              wojewodztwo: addressPath.voivodeship || '',
              powiat: addressPath.county || '',
              gmina: addressPath.municipality || '',
              miejscowosc: addressPath.locality || '',
              ulica: addressPath.street || '',
            },
            wspolrzedne: {
              latitude: entity.latitude || null,
              longitude: entity.longitude || null,
              wysokoscNpm: entity.wysokoscNpm || null,
            },
            parametryTechniczne: {
              producent: entity.producent || '',
              model: entity.model || '',
              liczbaPortow: entity.liczbaPortow || 0,
              pasmoMaksymalne: entity.pasmoMaksymalne || 0,
            },
            status: {
              statusOperacyjny: entity.statusOperacyjny,
              dataInstalacji: entity.dataInstalacji || null,
            },
          };
        })
      );

      ctx.body = {
        data: ukeData,
        meta: {
          count: ukeData.length,
          dataEksportu: new Date().toISOString(),
        },
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },
}));

