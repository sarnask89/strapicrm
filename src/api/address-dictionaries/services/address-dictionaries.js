'use strict';

/**
 * Address dictionaries service - zarządzanie słownikami TERC, SIMC, ULIC
 */

const fs = require('fs').promises;
const path = require('path');

// Cache dla słowników
let tercCache = null;
let simcCache = null;
let ulicCache = null;
let lastUpdate = null;

// URL do danych GUS (przykładowe - mogą wymagać aktualizacji)
const GUS_TERC_URL = 'https://stat.gov.pl/baza-statystyczna/opracowania-wieloletnie/krajowy-rejestr-urzedowy-podzialu-terytorialnego-kraju-teryt/';
const DATA_DIR = path.join(process.cwd(), 'data', 'dictionaries');

// Helper do wyszukiwania w danych
function searchInData(data, query, limit = 50) {
  if (!query || query.length < 2) return [];
  
  const searchTerm = query.toLowerCase();
  const results = data.filter(item => {
    const name = (item.name || item.nazwa || '').toLowerCase();
    const code = (item.code || item.kod || '').toLowerCase();
    return name.includes(searchTerm) || code.includes(searchTerm);
  }).slice(0, limit);
  
  return results;
}

// Przykładowe dane (fallback)
function getSampleTercData() {
  return [
    { code: '02', name: 'Dolnośląskie' },
    { code: '04', name: 'Kujawsko-pomorskie' },
    { code: '06', name: 'Lubelskie' },
    { code: '08', name: 'Lubuskie' },
    { code: '10', name: 'Łódzkie' },
    { code: '12', name: 'Małopolskie' },
    { code: '14', name: 'Mazowieckie' },
    { code: '16', name: 'Opolskie' },
    { code: '18', name: 'Podkarpackie' },
    { code: '20', name: 'Podlaskie' },
    { code: '22', name: 'Pomorskie' },
    { code: '24', name: 'Śląskie' },
    { code: '26', name: 'Świętokrzyskie' },
    { code: '28', name: 'Warmińsko-mazurskie' },
    { code: '30', name: 'Wielkopolskie' },
    { code: '32', name: 'Zachodniopomorskie' },
    { code: '0201', name: 'powiat bolesławiecki' },
    { code: '0202', name: 'powiat dzierżoniowski' },
    { code: '0203', name: 'powiat głogowski' },
    { code: '0201011', name: 'Bolesławiec (gmina miejska)' },
    { code: '0201012', name: 'Bolesławiec (gmina wiejska)' },
  ];
}

function getSampleSimcData() {
  return [
    { code: '0123456', terc: '0201011', name: 'Bolesławiec' },
    { code: '0123457', terc: '0201012', name: 'Bolesławiec (wieś)' },
  ];
}

function getSampleUlicData() {
  return [
    { code: '0987654', simc: '0123456', name: 'ul. Długa' },
    { code: '0987655', simc: '0123456', name: 'ul. Krótka' },
    { code: '0987656', simc: '0123456', name: 'pl. Wolności' },
  ];
}

module.exports = ({ strapi }) => {
  
  // Wewnętrzne metody ładowania słowników
  const loadTercDictionary = async () => {
    if (tercCache && lastUpdate) {
      const cacheAge = Date.now() - lastUpdate;
      if (cacheAge < 24 * 60 * 60 * 1000) {
        return tercCache;
      }
    }

    try {
      const filePath = path.join(DATA_DIR, 'TERC.json');
      try {
        const data = await fs.readFile(filePath, 'utf8');
        tercCache = JSON.parse(data);
        lastUpdate = Date.now();
        return tercCache;
      } catch (fileError) {
        strapi.log.warn('TERC dictionary file not found, using sample data');
        return getSampleTercData();
      }
    } catch (error) {
      strapi.log.error('Error loading TERC dictionary:', error);
      return getSampleTercData();
    }
  };

  const loadSimcDictionary = async () => {
    if (simcCache && lastUpdate) {
      const cacheAge = Date.now() - lastUpdate;
      if (cacheAge < 24 * 60 * 60 * 1000) {
        return simcCache;
      }
    }

    try {
      const filePath = path.join(DATA_DIR, 'SIMC.json');
      try {
        const data = await fs.readFile(filePath, 'utf8');
        simcCache = JSON.parse(data);
        return simcCache;
      } catch (fileError) {
        strapi.log.warn('SIMC dictionary file not found, using sample data');
        return getSampleSimcData();
      }
    } catch (error) {
      strapi.log.error('Error loading SIMC dictionary:', error);
      return getSampleSimcData();
    }
  };

  const loadUlicDictionary = async () => {
    if (ulicCache && lastUpdate) {
      const cacheAge = Date.now() - lastUpdate;
      if (cacheAge < 24 * 60 * 60 * 1000) {
        return ulicCache;
      }
    }

    try {
      const filePath = path.join(DATA_DIR, 'ULIC.json');
      try {
        const data = await fs.readFile(filePath, 'utf8');
        ulicCache = JSON.parse(data);
        return ulicCache;
      } catch (fileError) {
        strapi.log.warn('ULIC dictionary file not found, using sample data');
        return getSampleUlicData();
      }
    } catch (error) {
      strapi.log.error('Error loading ULIC dictionary:', error);
      return getSampleUlicData();
    }
  };

  return {
  /**
   * Pobierz województwa (TERC poziom 1) - z bazy danych lub pliku
   */
  async getVoivodeships(query = '', useDatabase = true) {
    try {
      // Spróbuj pobrać z bazy danych
      if (useDatabase) {
        try {
          const tercRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
            filters: {
              level: 1,
              isActive: true,
            },
            limit: 100,
          });
          
          if (tercRecords.length > 0) {
            let voivodeships = tercRecords.map(item => ({
              code: item.code,
              name: item.name,
              type: 'województwo',
              id: item.id,
            }));
            
            if (query) {
              return searchInData(voivodeships, query);
            }
            
            return voivodeships;
          }
        } catch (dbError) {
          strapi.log.warn('Nie można pobrać z bazy danych, używam pliku:', dbError.message);
        }
      }
      
      // Fallback do pliku
      const terc = await loadTercDictionary();
      const voivodeships = terc
        .filter(item => item.code && item.code.length === 2)
        .map(item => ({
          code: item.code,
          name: item.name,
          type: 'województwo'
        }));
      
      if (query) {
        return searchInData(voivodeships, query);
      }
      
      return voivodeships;
    } catch (error) {
      strapi.log.error('Error loading voivodeships:', error);
      throw error;
    }
  },

  /**
   * Pobierz powiaty dla danego województwa (TERC poziom 2) - z bazy danych lub pliku
   */
  async getCounties(voivodeshipCode, query = '', useDatabase = true) {
    try {
      // Spróbuj pobrać z bazy danych
      if (useDatabase) {
        try {
          const tercRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
            filters: {
              level: 2,
              isActive: true,
              code: { $startsWith: voivodeshipCode },
            },
            limit: 500,
          });
          
          if (tercRecords.length > 0) {
            let counties = tercRecords.map(item => ({
              code: item.code,
              name: item.name,
              voivodeshipCode: item.code.substring(0, 2),
              type: 'powiat',
              id: item.id,
            }));
            
            if (query) {
              return searchInData(counties, query);
            }
            
            return counties;
          }
        } catch (dbError) {
          strapi.log.warn('Nie można pobrać z bazy danych, używam pliku:', dbError.message);
        }
      }
      
      // Fallback do pliku
      const terc = await loadTercDictionary();
      const counties = terc
        .filter(item => {
          if (!item.code || item.code.length !== 4) return false;
          return item.code.startsWith(voivodeshipCode);
        })
        .map(item => ({
          code: item.code,
          name: item.name,
          voivodeshipCode: item.code.substring(0, 2),
          type: 'powiat'
        }));
      
      if (query) {
        return searchInData(counties, query);
      }
      
      return counties;
    } catch (error) {
      strapi.log.error('Error loading counties:', error);
      throw error;
    }
  },

  /**
   * Pobierz gminy dla danego powiatu (TERC poziom 3) - z bazy danych lub pliku
   */
  async getMunicipalities(countyCode, query = '', useDatabase = true) {
    try {
      // Spróbuj pobrać z bazy danych
      if (useDatabase) {
        try {
          const tercRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
            filters: {
              level: 3,
              isActive: true,
              code: { $startsWith: countyCode },
            },
            limit: 500,
          });
          
          if (tercRecords.length > 0) {
            let municipalities = tercRecords.map(item => ({
              code: item.code,
              name: item.name,
              voivodeshipCode: item.code.substring(0, 2),
              countyCode: item.code.substring(0, 4),
              type: 'gmina',
              id: item.id,
            }));
            
            if (query) {
              return searchInData(municipalities, query);
            }
            
            return municipalities;
          }
        } catch (dbError) {
          strapi.log.warn('Nie można pobrać z bazy danych, używam pliku:', dbError.message);
        }
      }
      
      // Fallback do pliku
      const terc = await loadTercDictionary();
      const municipalities = terc
        .filter(item => {
          if (!item.code || item.code.length !== 7) return false;
          return item.code.startsWith(countyCode);
        })
        .map(item => ({
          code: item.code,
          name: item.name,
          voivodeshipCode: item.code.substring(0, 2),
          countyCode: item.code.substring(0, 4),
          type: 'gmina'
        }));
      
      if (query) {
        return searchInData(municipalities, query);
      }
      
      return municipalities;
    } catch (error) {
      strapi.log.error('Error loading municipalities:', error);
      throw error;
    }
  },

  /**
   * Pobierz miejscowości (SIMC) dla danej gminy - z bazy danych lub pliku
   */
  async getLocalities(municipalityCode, query = '', useDatabase = true) {
    try {
      // Spróbuj pobrać z bazy danych
      if (useDatabase) {
        try {
          const simcRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-simc-records', {
            filters: {
              terc: municipalityCode,
              isActive: true,
            },
            limit: 1000,
          });
          
          if (simcRecords.length > 0) {
            let localities = simcRecords.map(item => ({
              code: item.code,
              name: item.name,
              terc: item.terc,
              type: 'miejscowość',
              id: item.id,
            }));
            
            if (query) {
              return searchInData(localities, query);
            }
            
            return localities;
          }
        } catch (dbError) {
          strapi.log.warn('Nie można pobrać z bazy danych, używam pliku:', dbError.message);
        }
      }
      
      // Fallback do pliku
      const simc = await loadSimcDictionary();
      const localities = simc
        .filter(item => {
          if (!item.terc || !item.code) return false;
          return item.terc === municipalityCode;
        })
        .map(item => ({
          code: item.code,
          name: item.name,
          terc: item.terc,
          type: 'miejscowość'
        }));
      
      if (query) {
        return searchInData(localities, query);
      }
      
      return localities;
    } catch (error) {
      strapi.log.error('Error loading localities:', error);
      throw error;
    }
  },

  /**
   * Pobierz ulice (ULIC) dla danej miejscowości - z bazy danych lub pliku
   */
  async getStreets(simcCode, query = '', useDatabase = true) {
    try {
      // Spróbuj pobrać z bazy danych
      if (useDatabase) {
        try {
          const ulicRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-ulic-records', {
            filters: {
              simc: simcCode,
              isActive: true,
            },
            limit: 1000,
          });
          
          if (ulicRecords.length > 0) {
            let streets = ulicRecords.map(item => ({
              code: item.code,
              name: item.name,
              simc: item.simc,
              type: 'ulica',
              id: item.id,
            }));
            
            if (query) {
              return searchInData(streets, query);
            }
            
            return streets;
          }
        } catch (dbError) {
          strapi.log.warn('Nie można pobrać z bazy danych, używam pliku:', dbError.message);
        }
      }
      
      // Fallback do pliku
      const ulic = await loadUlicDictionary();
      const streets = ulic
        .filter(item => {
          if (!item.simc || !item.code) return false;
          return item.simc === simcCode;
        })
        .map(item => ({
          code: item.code,
          name: item.name,
          simc: item.simc,
          type: 'ulica'
        }));
      
      if (query) {
        return searchInData(streets, query);
      }
      
      return streets;
    } catch (error) {
      strapi.log.error('Error loading streets:', error);
      throw error;
    }
  },

    /**
     * Wczytaj słownik TERC - publiczna metoda
     */
    loadTercDictionary: loadTercDictionary,

    /**
     * Wczytaj słownik SIMC - publiczna metoda
     */
    loadSimcDictionary: loadSimcDictionary,

    /**
     * Wczytaj słownik ULIC - publiczna metoda
     */
    loadUlicDictionary: loadUlicDictionary,

    /**
     * Pobierz pełną ścieżkę adresową na podstawie kodów - z bazy danych lub pliku
     */
    async getAddressPath(terc, simc = null, ulic = null, useDatabase = true) {
      try {
        let result = {
          voivodeship: null,
          county: null,
          municipality: null,
          locality: null,
          street: null
        };

        if (terc) {
          // Spróbuj pobrać z bazy danych
          if (useDatabase) {
            try {
              const tercRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
                filters: { code: terc, isActive: true },
                limit: 1,
              });
              
              if (tercRecords.length > 0) {
                const municipality = tercRecords[0];
                result.municipality = municipality.name;
                
                // Pobierz powiat
                const countyCode = terc.substring(0, 4);
                const countyRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
                  filters: { code: countyCode, isActive: true },
                  limit: 1,
                });
                if (countyRecords.length > 0) {
                  result.county = countyRecords[0].name;
                }
                
                // Pobierz województwo
                const voivodeshipCode = terc.substring(0, 2);
                const voivodeshipRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
                  filters: { code: voivodeshipCode, isActive: true },
                  limit: 1,
                });
                if (voivodeshipRecords.length > 0) {
                  result.voivodeship = voivodeshipRecords[0].name;
                }
              }
            } catch (dbError) {
              strapi.log.warn('Nie można pobrać TERC z bazy danych, używam pliku:', dbError.message);
              useDatabase = false;
            }
          }
          
          // Fallback do pliku
          if (!result.municipality) {
            const tercData = await loadTercDictionary();
            const municipality = tercData.find(item => item.code === terc);
            if (municipality) {
              result.municipality = municipality.name;
              const countyCode = terc.substring(0, 4);
              const county = tercData.find(item => item.code === countyCode);
              if (county) {
                result.county = county.name;
                const voivodeshipCode = terc.substring(0, 2);
                const voivodeship = tercData.find(item => item.code === voivodeshipCode);
                if (voivodeship) {
                  result.voivodeship = voivodeship.name;
                }
              }
            }
          }
        }

        if (simc) {
          // Spróbuj pobrać z bazy danych
          if (useDatabase) {
            try {
              const simcRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-simc-records', {
                filters: { code: simc, isActive: true },
                limit: 1,
              });
              if (simcRecords.length > 0) {
                result.locality = simcRecords[0].name;
              }
            } catch (dbError) {
              // Fallback do pliku
              const simcData = await loadSimcDictionary();
              const locality = simcData.find(item => item.code === simc);
              if (locality) {
                result.locality = locality.name;
              }
            }
          } else {
            const simcData = await loadSimcDictionary();
            const locality = simcData.find(item => item.code === simc);
            if (locality) {
              result.locality = locality.name;
            }
          }
        }

        if (ulic) {
          // Spróbuj pobrać z bazy danych
          if (useDatabase) {
            try {
              const ulicRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-ulic-records', {
                filters: { code: ulic, isActive: true },
                limit: 1,
              });
              if (ulicRecords.length > 0) {
                result.street = ulicRecords[0].name;
              }
            } catch (dbError) {
              // Fallback do pliku
              const ulicData = await loadUlicDictionary();
              const street = ulicData.find(item => item.code === ulic);
              if (street) {
                result.street = street.name;
              }
            }
          } else {
            const ulicData = await loadUlicDictionary();
            const street = ulicData.find(item => item.code === ulic);
            if (street) {
              result.street = street.name;
            }
          }
        }

        return result;
      } catch (error) {
        strapi.log.error('Error getting address path:', error);
        throw error;
      }
    }
  };
};
