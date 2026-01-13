'use strict';

/**
 * Serwis synchronizacji słowników UKE z bazą danych
 */

const fs = require('fs').promises;
const path = require('path');
const { parseString } = require('xml2js');

module.exports = ({ strapi }) => ({
  
  /**
   * Synchronizuj słownik TERC z plików do bazy danych
   */
  async syncTercFromFile(forceUpdate = false) {
    try {
      strapi.log.info('Rozpoczynam synchronizację TERC z pliku do bazy danych...');
      
      const filePath = path.join(process.cwd(), 'data', 'dictionaries', 'TERC.json');
      
      // Sprawdź czy plik istnieje
      try {
        await fs.access(filePath);
      } catch (error) {
        throw new Error('Plik TERC.json nie istnieje. Najpierw pobierz słowniki.');
      }
      
      // Wczytaj dane z pliku
      const fileData = await fs.readFile(filePath, 'utf8');
      const tercData = JSON.parse(fileData);
      
      strapi.log.info(`Znaleziono ${tercData.length} rekordów TERC do synchronizacji`);
      
      let created = 0;
      let updated = 0;
      let skipped = 0;
      const syncDate = new Date();
      const sourceFile = `TERC.json-${new Date().toISOString().split('T')[0]}`;
      
      for (const item of tercData) {
        try {
          // Określ poziom i typ
          const codeLength = item.code ? item.code.length : 0;
          let level, type, parentCode;
          
          if (codeLength === 2) {
            level = 1;
            type = 'województwo';
            parentCode = null;
          } else if (codeLength === 4) {
            level = 2;
            type = 'powiat';
            parentCode = item.code.substring(0, 2);
          } else if (codeLength === 7) {
            level = 3;
            type = 'gmina';
            parentCode = item.code.substring(0, 4);
          } else {
            skipped++;
            continue;
          }
          
          // Sprawdź czy rekord istnieje
          const existing = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
            filters: { code: item.code },
            limit: 1,
          });
          
          const recordData = {
            code: item.code,
            name: item.name,
            type: type,
            level: level,
            parentCode: parentCode,
            woj: item.woj || item.code.substring(0, 2),
            pow: item.pow || (codeLength >= 4 ? item.code.substring(0, 4) : null),
            gmi: item.gmi || (codeLength >= 7 ? item.code.substring(0, 7) : null),
            rodz: item.rodz || item.type || null,
            isActive: true,
            syncDate: syncDate,
            sourceFile: sourceFile,
          };
          
          if (existing.length > 0) {
            // Aktualizuj istniejący rekord
            await strapi.entityService.update('api::uke-dictionary.uke-dictionary-terc-records', existing[0].id, {
              data: recordData,
            });
            updated++;
          } else {
            // Utwórz nowy rekord
            await strapi.entityService.create('api::uke-dictionary.uke-dictionary-terc-records', {
              data: recordData,
            });
            created++;
          }
          
          // Progress log co 1000 rekordów
          if ((created + updated) % 1000 === 0) {
            strapi.log.info(`Przetworzono ${created + updated}/${tercData.length} rekordów TERC...`);
          }
        } catch (error) {
          strapi.log.error(`Błąd przetwarzania rekordu TERC ${item.code}:`, error.message);
          skipped++;
        }
      }
      
      strapi.log.info(`Synchronizacja TERC zakończona: utworzono ${created}, zaktualizowano ${updated}, pominięto ${skipped}`);
      
      return {
        success: true,
        message: `Synchronizacja TERC zakończona`,
        stats: {
          total: tercData.length,
          created,
          updated,
          skipped,
        },
      };
    } catch (error) {
      strapi.log.error('Błąd synchronizacji TERC:', error);
      throw error;
    }
  },

  /**
   * Synchronizuj słownik SIMC z plików do bazy danych
   */
  async syncSimcFromFile(forceUpdate = false) {
    try {
      strapi.log.info('Rozpoczynam synchronizację SIMC z pliku do bazy danych...');
      
      const filePath = path.join(process.cwd(), 'data', 'dictionaries', 'SIMC.json');
      
      try {
        await fs.access(filePath);
      } catch (error) {
        throw new Error('Plik SIMC.json nie istnieje. Najpierw pobierz słowniki.');
      }
      
      const fileData = await fs.readFile(filePath, 'utf8');
      const simcData = JSON.parse(fileData);
      
      strapi.log.info(`Znaleziono ${simcData.length} rekordów SIMC do synchronizacji`);
      
      let created = 0;
      let updated = 0;
      let skipped = 0;
      const syncDate = new Date();
      const sourceFile = `SIMC.json-${new Date().toISOString().split('T')[0]}`;
      
      for (const item of simcData) {
        try {
          if (!item.code || !item.terc) {
            skipped++;
            continue;
          }
          
          const existing = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-simc-records', {
            filters: { code: item.code },
            limit: 1,
          });
          
          // Znajdź powiązany rekord TERC
          let tercRecord = null;
          try {
            const tercRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
              filters: { code: item.terc },
              limit: 1,
            });
            tercRecord = tercRecords.length > 0 ? tercRecords[0].id : null;
          } catch (error) {
            // TERC nie znalezione - kontynuuj bez relacji
          }
          
          const recordData = {
            code: item.code,
            name: item.name,
            terc: item.terc,
            rodz: item.rodz || null,
            rm: item.rm || null,
            isActive: true,
            syncDate: syncDate,
            sourceFile: sourceFile,
            tercRecord: tercRecord,
          };
          
          if (existing.length > 0) {
            await strapi.entityService.update('api::uke-dictionary.uke-dictionary-simc-records', existing[0].id, {
              data: recordData,
            });
            updated++;
          } else {
            await strapi.entityService.create('api::uke-dictionary.uke-dictionary-simc-records', {
              data: recordData,
            });
            created++;
          }
          
          if ((created + updated) % 1000 === 0) {
            strapi.log.info(`Przetworzono ${created + updated}/${simcData.length} rekordów SIMC...`);
          }
        } catch (error) {
          strapi.log.error(`Błąd przetwarzania rekordu SIMC ${item.code}:`, error.message);
          skipped++;
        }
      }
      
      strapi.log.info(`Synchronizacja SIMC zakończona: utworzono ${created}, zaktualizowano ${updated}, pominięto ${skipped}`);
      
      return {
        success: true,
        message: `Synchronizacja SIMC zakończona`,
        stats: {
          total: simcData.length,
          created,
          updated,
          skipped,
        },
      };
    } catch (error) {
      strapi.log.error('Błąd synchronizacji SIMC:', error);
      throw error;
    }
  },

  /**
   * Synchronizuj słownik ULIC z plików do bazy danych
   */
  async syncUlicFromFile(forceUpdate = false) {
    try {
      strapi.log.info('Rozpoczynam synchronizację ULIC z pliku do bazy danych...');
      
      const filePath = path.join(process.cwd(), 'data', 'dictionaries', 'ULIC.json');
      
      try {
        await fs.access(filePath);
      } catch (error) {
        throw new Error('Plik ULIC.json nie istnieje. Najpierw pobierz słowniki.');
      }
      
      const fileData = await fs.readFile(filePath, 'utf8');
      const ulicData = JSON.parse(fileData);
      
      strapi.log.info(`Znaleziono ${ulicData.length} rekordów ULIC do synchronizacji`);
      
      let created = 0;
      let updated = 0;
      let skipped = 0;
      const syncDate = new Date();
      const sourceFile = `ULIC.json-${new Date().toISOString().split('T')[0]}`;
      
      for (const item of ulicData) {
        try {
          if (!item.code || !item.simc) {
            skipped++;
            continue;
          }
          
          const existing = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-ulic-records', {
            filters: { code: item.code },
            limit: 1,
          });
          
          // Znajdź powiązany rekord SIMC
          let simcRecord = null;
          try {
            const simcRecords = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-simc-records', {
              filters: { code: item.simc },
              limit: 1,
            });
            simcRecord = simcRecords.length > 0 ? simcRecords[0].id : null;
          } catch (error) {
            // SIMC nie znalezione
          }
          
          const recordData = {
            code: item.code,
            name: item.name,
            simc: item.simc,
            cecha: item.cecha || null,
            isActive: true,
            syncDate: syncDate,
            sourceFile: sourceFile,
            simcRecord: simcRecord,
          };
          
          if (existing.length > 0) {
            await strapi.entityService.update('api::uke-dictionary.uke-dictionary-ulic-records', existing[0].id, {
              data: recordData,
            });
            updated++;
          } else {
            await strapi.entityService.create('api::uke-dictionary.uke-dictionary-ulic-records', {
              data: recordData,
            });
            created++;
          }
          
          if ((created + updated) % 1000 === 0) {
            strapi.log.info(`Przetworzono ${created + updated}/${ulicData.length} rekordów ULIC...`);
          }
        } catch (error) {
          strapi.log.error(`Błąd przetwarzania rekordu ULIC ${item.code}:`, error.message);
          skipped++;
        }
      }
      
      strapi.log.info(`Synchronizacja ULIC zakończona: utworzono ${created}, zaktualizowano ${updated}, pominięto ${skipped}`);
      
      return {
        success: true,
        message: `Synchronizacja ULIC zakończona`,
        stats: {
          total: ulicData.length,
          created,
          updated,
          skipped,
        },
      };
    } catch (error) {
      strapi.log.error('Błąd synchronizacji ULIC:', error);
      throw error;
    }
  },

  /**
   * Synchronizuj wszystkie słowniki
   */
  async syncAllFromFiles(forceUpdate = false) {
    try {
      strapi.log.info('Rozpoczynam synchronizację wszystkich słowników...');
      
      const results = {
        terc: null,
        simc: null,
        ulic: null,
      };

      try {
        results.terc = await this.syncTercFromFile(forceUpdate);
      } catch (error) {
        strapi.log.error('Błąd synchronizacji TERC:', error);
        results.terc = { success: false, error: error.message };
      }

      try {
        results.simc = await this.syncSimcFromFile(forceUpdate);
      } catch (error) {
        strapi.log.error('Błąd synchronizacji SIMC:', error);
        results.simc = { success: false, error: error.message };
      }

      try {
        results.ulic = await this.syncUlicFromFile(forceUpdate);
      } catch (error) {
        strapi.log.error('Błąd synchronizacji ULIC:', error);
        results.ulic = { success: false, error: error.message };
      }

      return {
        success: true,
        message: 'Synchronizacja wszystkich słowników zakończona',
        results,
      };
    } catch (error) {
      strapi.log.error('Błąd synchronizacji słowników:', error);
      throw error;
    }
  },

  /**
   * Pobierz statystyki słowników w bazie danych
   */
  async getDictionaryStats() {
    try {
      const tercCount = await strapi.entityService.count('api::uke-dictionary.uke-dictionary-terc-records');
      const simcCount = await strapi.entityService.count('api::uke-dictionary.uke-dictionary-simc-records');
      const ulicCount = await strapi.entityService.count('api::uke-dictionary.uke-dictionary-ulic-records');
      
      const tercActive = await strapi.entityService.count('api::uke-dictionary.uke-dictionary-terc-records', {
        filters: { isActive: true },
      });
      
      const simcActive = await strapi.entityService.count('api::uke-dictionary.uke-dictionary-simc-records', {
        filters: { isActive: true },
      });
      
      const ulicActive = await strapi.entityService.count('api::uke-dictionary.uke-dictionary-ulic-records', {
        filters: { isActive: true },
      });
      
      // Znajdź ostatnią datę synchronizacji
      const lastSyncTerc = await strapi.entityService.findMany('api::uke-dictionary.uke-dictionary-terc-records', {
        sort: { syncDate: 'DESC' },
        limit: 1,
      });
      
      return {
        terc: {
          total: tercCount,
          active: tercActive,
          inactive: tercCount - tercActive,
          lastSync: lastSyncTerc.length > 0 ? lastSyncTerc[0].syncDate : null,
        },
        simc: {
          total: simcCount,
          active: simcActive,
          inactive: simcCount - simcActive,
        },
        ulic: {
          total: ulicCount,
          active: ulicActive,
          inactive: ulicCount - ulicActive,
        },
      };
    } catch (error) {
      strapi.log.error('Błąd pobierania statystyk:', error);
      throw error;
    }
  },
});





