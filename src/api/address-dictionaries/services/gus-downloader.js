'use strict';

/**
 * Serwis do automatycznego pobierania słowników GUS (TERC, SIMC, ULIC)
 */

const axios = require('axios');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const { parseString } = require('xml2js');

// URL-e do plików GUS (wymagają aktualizacji - należy sprawdzić na stronie eTERYT)
const GUS_BASE_URL = 'https://eteryt.stat.gov.pl/eTeryt/dane/';
const DATA_DIR = path.join(process.cwd(), 'data', 'dictionaries');
const DOWNLOADS_DIR = path.join(process.cwd(), 'data', 'dictionaries', 'downloads');

// Upewnij się, że katalogi istnieją
async function ensureDirectories() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(DOWNLOADS_DIR, { recursive: true });
}

/**
 * Pobierz plik XML z URL i zapisz lokalnie
 */
async function downloadFile(url, destinationPath) {
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
      timeout: 300000, // 5 minut timeout
    });

    await fs.mkdir(path.dirname(destinationPath), { recursive: true });
    const writer = fsSync.createWriteStream(destinationPath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  } catch (error) {
    throw new Error(`Błąd podczas pobierania pliku: ${error.message}`);
  }
}

/**
 * Parsuj plik XML do obiektu JavaScript
 */
async function parseXMLFile(filePath) {
  try {
    const xmlData = await fs.readFile(filePath, 'utf8');
    return new Promise((resolve, reject) => {
      parseString(xmlData, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  } catch (error) {
    throw new Error(`Błąd podczas parsowania XML: ${error.message}`);
  }
}

/**
 * Parsuj plik CSV do tablicy obiektów (prosta implementacja)
 */
async function parseCSVFile(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];
    
    // Pierwsza linia to nagłówek
    const headers = lines[0].split(';').map(h => h.trim().replace(/"/g, ''));
    const results = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(';').map(v => v.trim().replace(/"/g, ''));
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      results.push(row);
    }
    
    return results;
  } catch (error) {
    throw new Error(`Błąd podczas parsowania CSV: ${error.message}`);
  }
}

/**
 * Konwertuj dane TERC z XML do formatu JSON
 */
function convertTercToJSON(xmlData) {
  const items = [];
  
  try {
    // Struktura XML może się różnić - dostosuj według rzeczywistej struktury plików GUS
    const rows = xmlData?.catalog?.row || xmlData?.TERC?.row || [];
    
    rows.forEach(row => {
      items.push({
        code: row.WOJ?.toString() + row.POW?.toString() + row.GMI?.toString() + row.RODZ?.toString() || row.KOD?.toString(),
        name: row.NAZWA?.toString() || row.NAZWA_DOD?.toString(),
        type: row.RODZ?.toString() || 'unknown',
        woj: row.WOJ?.toString(),
        pow: row.POW?.toString(),
        gmi: row.GMI?.toString(),
        rodz: row.RODZ?.toString(),
      });
    });
  } catch (error) {
    console.error('Błąd konwersji TERC:', error);
  }
  
  return items;
}

/**
 * Konwertuj dane SIMC z XML do formatu JSON
 */
function convertSimcToJSON(xmlData) {
  const items = [];
  
  try {
    const rows = xmlData?.catalog?.row || xmlData?.SIMC?.row || [];
    
    rows.forEach(row => {
      items.push({
        code: row.SYM?.toString() || row.KOD?.toString(),
        terc: row.SYM?.toString().substring(0, 7) || row.TERC?.toString(),
        name: row.NAZWA?.toString(),
        rodz: row.RODZ?.toString(),
      });
    });
  } catch (error) {
    console.error('Błąd konwersji SIMC:', error);
  }
  
  return items;
}

/**
 * Konwertuj dane ULIC z XML do formatu JSON
 */
function convertUlicToJSON(xmlData) {
  const items = [];
  
  try {
    const rows = xmlData?.catalog?.row || xmlData?.ULIC?.row || [];
    
    rows.forEach(row => {
      items.push({
        code: row.SYM_UL?.toString() || row.KOD?.toString(),
        simc: row.SYM?.toString() || row.SIMC?.toString(),
        name: row.NAZWA_1?.toString() + ' ' + (row.NAZWA_2?.toString() || ''),
        cecha: row.CECHA?.toString(),
      });
    });
  } catch (error) {
    console.error('Błąd konwersji ULIC:', error);
  }
  
  return items;
}

module.exports = ({ strapi }) => ({
  
  /**
   * Pobierz i zaktualizuj słownik TERC
   */
  async downloadTerc(forceUpdate = false) {
    try {
      await ensureDirectories();
      
      strapi.log.info('Rozpoczynam pobieranie słownika TERC...');
      
      // TODO: Zaktualizuj URL do rzeczywistego pliku GUS
      // Przykładowe URL-e (wymagają weryfikacji na stronie eTERYT):
      const tercUrl = process.env.GUS_TERC_URL || `${GUS_BASE_URL}TERC/TERC.xml`;
      
      const downloadPath = path.join(DOWNLOADS_DIR, 'TERC.xml');
      const jsonPath = path.join(DATA_DIR, 'TERC.json');
      
      // Sprawdź czy plik już istnieje i czy nie wymuszamy aktualizacji
      if (!forceUpdate) {
        try {
          const stats = await fs.stat(jsonPath);
          const age = Date.now() - stats.mtimeMs;
          // Jeśli plik ma mniej niż 30 dni, nie pobieraj ponownie
          if (age < 30 * 24 * 60 * 60 * 1000) {
            strapi.log.info('Słownik TERC jest aktualny, pomijam pobieranie');
            return { success: true, message: 'Słownik już aktualny', cached: true };
          }
        } catch (error) {
          // Plik nie istnieje, kontynuuj pobieranie
        }
      }
      
      // Pobierz plik
      await downloadFile(tercUrl, downloadPath);
      strapi.log.info('Plik TERC pobrany');
      
      // Parsuj XML
      const xmlData = await parseXMLFile(downloadPath);
      const jsonData = convertTercToJSON(xmlData);
      
      // Zapisz jako JSON
      await fs.writeFile(jsonPath, JSON.stringify(jsonData, null, 2), 'utf8');
      strapi.log.info(`Słownik TERC zaktualizowany: ${jsonData.length} rekordów`);
      
      // Automatyczna synchronizacja z bazą danych
      try {
        const syncService = strapi.service('api::uke-dictionary.uke-dictionary-sync');
        if (syncService) {
          strapi.log.info('Rozpoczynam automatyczną synchronizację TERC z bazą danych...');
          await syncService.syncTercFromFile(false);
        }
      } catch (syncError) {
        strapi.log.warn('Błąd automatycznej synchronizacji z bazą danych:', syncError.message);
      }
      
      return {
        success: true,
        message: `Słownik TERC zaktualizowany: ${jsonData.length} rekordów`,
        count: jsonData.length,
      };
    } catch (error) {
      strapi.log.error('Błąd podczas pobierania TERC:', error);
      throw error;
    }
  },

  /**
   * Pobierz i zaktualizuj słownik SIMC
   */
  async downloadSimc(forceUpdate = false) {
    try {
      await ensureDirectories();
      
      strapi.log.info('Rozpoczynam pobieranie słownika SIMC...');
      
      const simcUrl = process.env.GUS_SIMC_URL || `${GUS_BASE_URL}SIMC/SIMC.xml`;
      
      const downloadPath = path.join(DOWNLOADS_DIR, 'SIMC.xml');
      const jsonPath = path.join(DATA_DIR, 'SIMC.json');
      
      if (!forceUpdate) {
        try {
          const stats = await fs.stat(jsonPath);
          const age = Date.now() - stats.mtimeMs;
          if (age < 30 * 24 * 60 * 60 * 1000) {
            strapi.log.info('Słownik SIMC jest aktualny, pomijam pobieranie');
            return { success: true, message: 'Słownik już aktualny', cached: true };
          }
        } catch (error) {
          // Plik nie istnieje
        }
      }
      
      await downloadFile(simcUrl, downloadPath);
      strapi.log.info('Plik SIMC pobrany');
      
      const xmlData = await parseXMLFile(downloadPath);
      const jsonData = convertSimcToJSON(xmlData);
      
      await fs.writeFile(jsonPath, JSON.stringify(jsonData, null, 2), 'utf8');
      strapi.log.info(`Słownik SIMC zaktualizowany: ${jsonData.length} rekordów`);
      
      // Automatyczna synchronizacja z bazą danych
      try {
        const syncService = strapi.service('api::uke-dictionary.uke-dictionary-sync');
        if (syncService) {
          strapi.log.info('Rozpoczynam automatyczną synchronizację SIMC z bazą danych...');
          await syncService.syncSimcFromFile(false);
        }
      } catch (syncError) {
        strapi.log.warn('Błąd automatycznej synchronizacji z bazą danych:', syncError.message);
      }
      
      return {
        success: true,
        message: `Słownik SIMC zaktualizowany: ${jsonData.length} rekordów`,
        count: jsonData.length,
      };
    } catch (error) {
      strapi.log.error('Błąd podczas pobierania SIMC:', error);
      throw error;
    }
  },

  /**
   * Pobierz i zaktualizuj słownik ULIC
   */
  async downloadUlic(forceUpdate = false) {
    try {
      await ensureDirectories();
      
      strapi.log.info('Rozpoczynam pobieranie słownika ULIC...');
      
      const ulicUrl = process.env.GUS_ULIC_URL || `${GUS_BASE_URL}ULIC/ULIC.xml`;
      
      const downloadPath = path.join(DOWNLOADS_DIR, 'ULIC.xml');
      const jsonPath = path.join(DATA_DIR, 'ULIC.json');
      
      if (!forceUpdate) {
        try {
          const stats = await fs.stat(jsonPath);
          const age = Date.now() - stats.mtimeMs;
          if (age < 30 * 24 * 60 * 60 * 1000) {
            strapi.log.info('Słownik ULIC jest aktualny, pomijam pobieranie');
            return { success: true, message: 'Słownik już aktualny', cached: true };
          }
        } catch (error) {
          // Plik nie istnieje
        }
      }
      
      await downloadFile(ulicUrl, downloadPath);
      strapi.log.info('Plik ULIC pobrany');
      
      const xmlData = await parseXMLFile(downloadPath);
      const jsonData = convertUlicToJSON(xmlData);
      
      await fs.writeFile(jsonPath, JSON.stringify(jsonData, null, 2), 'utf8');
      strapi.log.info(`Słownik ULIC zaktualizowany: ${jsonData.length} rekordów`);
      
      // Automatyczna synchronizacja z bazą danych
      try {
        const syncService = strapi.service('api::uke-dictionary.uke-dictionary-sync');
        if (syncService) {
          strapi.log.info('Rozpoczynam automatyczną synchronizację ULIC z bazą danych...');
          await syncService.syncUlicFromFile(false);
        }
      } catch (syncError) {
        strapi.log.warn('Błąd automatycznej synchronizacji z bazą danych:', syncError.message);
      }
      
      return {
        success: true,
        message: `Słownik ULIC zaktualizowany: ${jsonData.length} rekordów`,
        count: jsonData.length,
      };
    } catch (error) {
      strapi.log.error('Błąd podczas pobierania ULIC:', error);
      throw error;
    }
  },

  /**
   * Pobierz wszystkie słowniki
   */
  async downloadAll(forceUpdate = false) {
    try {
      strapi.log.info('Rozpoczynam pobieranie wszystkich słowników GUS...');
      
      const results = {
        terc: null,
        simc: null,
        ulic: null,
      };

      try {
        results.terc = await this.downloadTerc(forceUpdate);
      } catch (error) {
        strapi.log.error('Błąd pobierania TERC:', error);
        results.terc = { success: false, error: error.message };
      }

      try {
        results.simc = await this.downloadSimc(forceUpdate);
      } catch (error) {
        strapi.log.error('Błąd pobierania SIMC:', error);
        results.simc = { success: false, error: error.message };
      }

      try {
        results.ulic = await this.downloadUlic(forceUpdate);
      } catch (error) {
        strapi.log.error('Błąd pobierania ULIC:', error);
        results.ulic = { success: false, error: error.message };
      }

      return {
        success: true,
        message: 'Pobieranie słowników zakończone',
        results,
      };
    } catch (error) {
      strapi.log.error('Błąd podczas pobierania słowników:', error);
      throw error;
    }
  },

  /**
   * Sprawdź dostępność aktualizacji
   */
  async checkForUpdates() {
    try {
      // TODO: Implementacja sprawdzania aktualizacji na stronie GUS
      // Można porównać daty ostatniej aktualizacji lub sprawdzić nagłówki HTTP
      
      return {
        terc: { lastCheck: new Date(), hasUpdate: false },
        simc: { lastCheck: new Date(), hasUpdate: false },
        ulic: { lastCheck: new Date(), hasUpdate: false },
      };
    } catch (error) {
      strapi.log.error('Błąd sprawdzania aktualizacji:', error);
      throw error;
    }
  },
});

