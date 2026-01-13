'use strict';

const axios = require('axios');
const xml2js = require('xml2js');
const AdmZip = require('adm-zip');
const fs = require('fs');
const path = require('path');

// URLs for TERYT data (GUS eTeryt)
const TERYT_URLS = {
  // Direct XML download URLs from GUS
  TERC: 'https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_pliki_pobierz/TERC_Urzedowy.xml',
  SIMC: 'https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_pliki_pobierz/SIMC_Urzedowy.xml',
  ULIC: 'https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_pliki_pobierz/ULIC_Urzedowy.xml',
};

// Alternative: Local files path
const LOCAL_DATA_PATH = process.env.TERYT_DATA_PATH || '/tmp/teryt-data';

module.exports = ({ strapi }) => ({

  /**
   * Download TERYT XML file from GUS
   */
  async downloadTerytFile(type) {
    const url = TERYT_URLS[type];
    if (!url) throw new Error(`Unknown TERYT type: ${type}`);

    strapi.log.info(`[TERYT] Downloading ${type} from GUS...`);
    
    try {
      const response = await axios.get(url, {
        responseType: 'text',
        timeout: 120000, // 2 minutes
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; Strapi TERYT Import)',
          'Accept': 'application/xml, text/xml, */*',
        }
      });
      
      strapi.log.info(`[TERYT] Downloaded ${type}: ${response.data.length} bytes`);
      return response.data;
    } catch (error) {
      strapi.log.error(`[TERYT] Download failed for ${type}: ${error.message}`);
      throw error;
    }
  },

  /**
   * Parse XML to JSON
   */
  async parseXml(xmlData) {
    const parser = new xml2js.Parser({
      explicitArray: false,
      mergeAttrs: true,
      trim: true,
    });
    return parser.parseStringPromise(xmlData);
  },

  /**
   * Import TERC data (Provinces, Counties, Municipalities)
   */
  async importTerc(xmlData) {
    strapi.log.info('[TERYT] Parsing TERC data...');
    const data = await this.parseXml(xmlData);
    
    const rows = data?.teryt?.catalog?.row || [];
    const rowsArray = Array.isArray(rows) ? rows : [rows];
    
    strapi.log.info(`[TERYT] Found ${rowsArray.length} TERC records`);

    const states = new Map();
    const districts = new Map();
    const boroughs = [];

    for (const row of rowsArray) {
      const woj = row.WOJ?.trim();
      const pow = row.POW?.trim();
      const gmi = row.GMI?.trim();
      const rodz = row.RODZ?.trim();
      const nazwa = row.NAZWA?.trim();

      if (!woj) continue;

      // Województwo (state)
      if (woj && !pow) {
        states.set(woj, { ident: woj, name: nazwa });
      }
      // Powiat (district)
      else if (woj && pow && !gmi) {
        const key = `${woj}${pow}`;
        districts.set(key, { ident: pow, name: nazwa, stateIdent: woj });
      }
      // Gmina (borough)
      else if (woj && pow && gmi) {
        const typeMap = { '1': 'urban', '2': 'rural', '3': 'urban-rural', '4': 'urban', '5': 'rural', '8': 'urban', '9': 'rural' };
        boroughs.push({
          ident: gmi,
          name: nazwa,
          type: typeMap[rodz] || 'other',
          districtIdent: `${woj}${pow}`,
          stateIdent: woj,
        });
      }
    }

    // Import states
    strapi.log.info(`[TERYT] Importing ${states.size} states...`);
    const stateIdMap = new Map();
    for (const [ident, state] of states) {
      try {
        const existing = await strapi.db.query('api::location-state.location-state').findOne({
          where: { ident },
        });
        
        let record;
        if (existing) {
          record = await strapi.db.query('api::location-state.location-state').update({
            where: { id: existing.id },
            data: { name: state.name },
          });
        } else {
          record = await strapi.db.query('api::location-state.location-state').create({
            data: { ident, name: state.name, publishedAt: new Date() },
          });
        }
        stateIdMap.set(ident, record.id);
      } catch (e) {
        strapi.log.warn(`[TERYT] Error importing state ${ident}: ${e.message}`);
      }
    }

    // Import districts
    strapi.log.info(`[TERYT] Importing ${districts.size} districts...`);
    const districtIdMap = new Map();
    for (const [key, district] of districts) {
      try {
        const stateId = stateIdMap.get(district.stateIdent);
        const existing = await strapi.db.query('api::location-district.location-district').findOne({
          where: { ident: district.ident, state: stateId },
        });
        
        let record;
        if (existing) {
          record = await strapi.db.query('api::location-district.location-district').update({
            where: { id: existing.id },
            data: { name: district.name },
          });
        } else {
          record = await strapi.db.query('api::location-district.location-district').create({
            data: { 
              ident: district.ident, 
              name: district.name, 
              state: stateId,
              publishedAt: new Date(),
            },
          });
        }
        districtIdMap.set(key, record.id);
      } catch (e) {
        strapi.log.warn(`[TERYT] Error importing district ${key}: ${e.message}`);
      }
    }

    // Import boroughs
    strapi.log.info(`[TERYT] Importing ${boroughs.length} boroughs...`);
    let boroughCount = 0;
    for (const borough of boroughs) {
      try {
        const districtId = districtIdMap.get(borough.districtIdent);
        if (!districtId) continue;

        const existing = await strapi.db.query('api::location-borough.location-borough').findOne({
          where: { ident: borough.ident, district: districtId },
        });
        
        if (existing) {
          await strapi.db.query('api::location-borough.location-borough').update({
            where: { id: existing.id },
            data: { name: borough.name, type: borough.type },
          });
        } else {
          await strapi.db.query('api::location-borough.location-borough').create({
            data: { 
              ident: borough.ident, 
              name: borough.name, 
              type: borough.type,
              district: districtId,
              publishedAt: new Date(),
            },
          });
        }
        boroughCount++;
      } catch (e) {
        // Skip duplicates silently
      }
    }

    return {
      states: states.size,
      districts: districts.size,
      boroughs: boroughCount,
    };
  },

  /**
   * Import SIMC data (Cities/Localities)
   */
  async importSimc(xmlData) {
    strapi.log.info('[TERYT] Parsing SIMC data...');
    const data = await this.parseXml(xmlData);
    
    const rows = data?.teryt?.catalog?.row || [];
    const rowsArray = Array.isArray(rows) ? rows : [rows];
    
    strapi.log.info(`[TERYT] Found ${rowsArray.length} SIMC records`);

    // First, get all boroughs with their district relations
    const boroughs = await strapi.db.query('api::location-borough.location-borough').findMany({
      populate: ['district'],
    });
    
    // Build lookup map: WOJ+POW+GMI+RODZ -> borough.id
    const boroughMap = new Map();
    // This requires matching TERC codes, simplified approach: use district+name
    
    let imported = 0;
    let batch = [];
    const BATCH_SIZE = 500;

    const typeMap = {
      '00': 'city', '01': 'village', '02': 'part', '03': 'settlement',
      '04': 'colony', '05': 'hamlet', '06': 'other', '07': 'other',
      '95': 'part', '96': 'part', '98': 'city', '99': 'village',
    };

    for (const row of rowsArray) {
      const sym = row.SYM?.trim();
      const nazwa = row.NAZWA?.trim();
      const rm = row.RM?.trim();
      
      if (!sym || !nazwa) continue;

      batch.push({
        identifier: sym,
        name: nazwa,
        cityType: typeMap[rm] || 'other',
        publishedAt: new Date(),
      });

      if (batch.length >= BATCH_SIZE) {
        // Bulk insert
        for (const item of batch) {
          try {
            const existing = await strapi.db.query('api::location-city.location-city').findOne({
              where: { identifier: item.identifier },
            });
            if (!existing) {
              await strapi.db.query('api::location-city.location-city').create({ data: item });
              imported++;
            }
          } catch (e) {
            // Skip
          }
        }
        batch = [];
        strapi.log.info(`[TERYT] Imported ${imported} cities so far...`);
      }
    }

    // Process remaining batch
    for (const item of batch) {
      try {
        const existing = await strapi.db.query('api::location-city.location-city').findOne({
          where: { identifier: item.identifier },
        });
        if (!existing) {
          await strapi.db.query('api::location-city.location-city').create({ data: item });
          imported++;
        }
      } catch (e) {
        // Skip
      }
    }

    return { cities: imported };
  },

  /**
   * Normalize street name for duplicate detection
   * Removes extra spaces, converts to lowercase, sorts words
   */
  normalizeStreetName(name) {
    if (!name) return '';
    return name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ')
      .split(' ')
      .sort()
      .join(' ');
  },

  /**
   * Import ULIC data (Streets) with duplicate detection
   */
  async importUlic(xmlData) {
    strapi.log.info('[TERYT] Parsing ULIC data...');
    const data = await this.parseXml(xmlData);
    
    const rows = data?.teryt?.catalog?.row || [];
    const rowsArray = Array.isArray(rows) ? rows : [rows];
    
    strapi.log.info(`[TERYT] Found ${rowsArray.length} ULIC records`);

    // Get cities for linking
    const cities = await strapi.db.query('api::location-city.location-city').findMany();
    const cityMap = new Map(cities.map(c => [c.identifier, c.id]));

    // Track normalized names to detect duplicates
    const normalizedMap = new Map(); // normalizedName -> { bestRecord, cityId }
    let imported = 0;
    let skipped = 0;
    let duplicates = 0;
    const BATCH_SIZE = 1000;

    const streetTypeMap = {
      'ul.': 'ulica', 'al.': 'aleja', 'pl.': 'plac', 'os.': 'osiedle',
      'rondo': 'rondo', 'park': 'park', 'bulw.': 'bulwar',
      'skwer': 'skwer', 'inne': 'inne',
    };

    // First pass: collect all records and identify duplicates
    for (const row of rowsArray) {
      const symUl = row.SYM_UL?.trim();
      const nazwa1 = row.NAZWA_1?.trim();
      const nazwa2 = row.NAZWA_2?.trim();
      const cecha = row.CECHA?.trim();
      const sym = row.SYM?.trim(); // City SIMC code

      if (!symUl || !nazwa1) continue;

      const cityId = cityMap.get(sym);
      const normalizedName = this.normalizeStreetName(nazwa1);
      
      const record = {
        ident: symUl,
        name: nazwa1,
        name2: nazwa2 || null,
        streetType: streetTypeMap[cecha] || 'inne',
        city: cityId,
        hasCity: !!cityId,
      };

      // Check if we already have this normalized name
      if (normalizedMap.has(normalizedName)) {
        const existing = normalizedMap.get(normalizedName);
        
        // Prefer records with cities over records without cities
        if (record.hasCity && !existing.hasCity) {
          normalizedMap.set(normalizedName, record);
          duplicates++;
        } else if (!record.hasCity && existing.hasCity) {
          duplicates++;
          // Keep existing (has city)
        } else if (record.hasCity && existing.hasCity) {
          // Both have cities - prefer the one that matches the city
          // If same city, keep first one
          if (record.city === existing.city) {
            duplicates++;
          } else {
            // Different cities - keep both (they're actually different streets)
            // But we'll handle this in the import phase
            normalizedMap.set(normalizedName, record);
            duplicates++;
          }
        } else {
          // Both without cities - keep first
          duplicates++;
        }
      } else {
        normalizedMap.set(normalizedName, record);
      }
    }

    strapi.log.info(`[TERYT] Found ${duplicates} potential duplicates, ${normalizedMap.size} unique streets`);

    // Second pass: import unique records
    const recordsToImport = Array.from(normalizedMap.values());
    let batch = [];

    for (const item of recordsToImport) {
      batch.push({
        identifier: item.ident,
        name: item.name,
        streetType: item.streetType,
        city: item.city,
        publishedAt: new Date(),
      });

      if (batch.length >= BATCH_SIZE) {
        for (const street of batch) {
          try {
            // Check for existing by identifier+city (original check)
            const existingByIdent = await strapi.db.query('api::location-street.location-street').findOne({
              where: { identifier: street.identifier, city: street.city },
            });
            
            if (existingByIdent) {
              skipped++;
              continue;
            }

            // Also check for duplicates by normalized name + city
            if (street.city) {
              const allStreetsInCity = await strapi.db.query('api::location-street.location-street').findMany({
                where: { city: street.city },
              });
              
              const normalizedNew = this.normalizeStreetName(street.name);
              const isDuplicate = allStreetsInCity.some(existing => {
                const normalizedExisting = this.normalizeStreetName(existing.name);
                return normalizedNew === normalizedExisting && existing.city === street.city;
              });
              
              if (isDuplicate) {
                skipped++;
                continue;
              }
            }

            await strapi.db.query('api::location-street.location-street').create({ data: street });
            imported++;
          } catch (e) {
            skipped++;
            strapi.log.warn(`[TERYT] Error importing street ${street.name}: ${e.message}`);
          }
        }
        batch = [];
        strapi.log.info(`[TERYT] Imported ${imported} streets, skipped ${skipped} duplicates...`);
      }
    }

    // Process remaining batch
    for (const street of batch) {
      try {
        const existingByIdent = await strapi.db.query('api::location-street.location-street').findOne({
          where: { identifier: street.identifier, city: street.city },
        });
        
        if (existingByIdent) {
          skipped++;
          continue;
        }

        // Check for duplicates by normalized name
        if (street.city) {
          const allStreetsInCity = await strapi.db.query('api::location-street.location-street').findMany({
            where: { city: street.city },
          });
          
          const normalizedNew = this.normalizeStreetName(street.name);
          const isDuplicate = allStreetsInCity.some(existing => {
            const normalizedExisting = this.normalizeStreetName(existing.name);
            return normalizedNew === normalizedExisting && existing.city === street.city;
          });
          
          if (isDuplicate) {
            skipped++;
            continue;
          }
        }

        await strapi.db.query('api::location-street.location-street').create({ data: street });
        imported++;
      } catch (e) {
        skipped++;
        strapi.log.warn(`[TERYT] Error importing street ${street.name}: ${e.message}`);
      }
    }

    strapi.log.info(`[TERYT] Import complete: ${imported} imported, ${skipped} skipped (duplicates)`);
    return { streets: imported, skipped, duplicates };
  },

  /**
   * Import from local XML file
   */
  async importFromFile(type, filePath) {
    strapi.log.info(`[TERYT] Reading ${type} from file: ${filePath}`);
    const xmlData = fs.readFileSync(filePath, 'utf-8');
    
    switch (type) {
      case 'TERC':
        return this.importTerc(xmlData);
      case 'SIMC':
        return this.importSimc(xmlData);
      case 'ULIC':
        return this.importUlic(xmlData);
      default:
        throw new Error(`Unknown type: ${type}`);
    }
  },

  /**
   * Full import from GUS
   */
  async importAll() {
    const results = {};
    
    try {
      // Import TERC first (hierarchy)
      const tercXml = await this.downloadTerytFile('TERC');
      results.terc = await this.importTerc(tercXml);
      
      // Import SIMC (cities)
      const simcXml = await this.downloadTerytFile('SIMC');
      results.simc = await this.importSimc(simcXml);
      
                  // Import ULIC (streets) - this is the largest
                  const ulicXml = await this.downloadTerytFile('ULIC');
                  results.ulic = await this.importUlic(ulicXml);
                  
                } catch (error) {
                  strapi.log.error(`[TERYT] Import failed: ${error.message}`);
                  results.error = error.message;
                }
                
                return results;
              },

              /**
               * Execute Python import script
               */
              async runPythonImport(type, district = null, filePath = null) {
                const { exec } = require('child_process');
                const path = require('path');
                
                const scriptPath = path.join(process.cwd(), 'scripts', 'import-teryt.py');
                let command = `python3 "${scriptPath}" --type ${type}`;
                
                if (district) {
                  command += ` --district ${district}`;
                }
                
                if (filePath) {
                  command += ` --file "${filePath}"`;
                }
                
                strapi.log.info(`[TERYT] Executing python script: ${command}`);
                
                return new Promise((resolve, reject) => {
                  exec(command, {
                    env: {
                      ...process.env,
                      STRAPI_URL: `http://localhost:${strapi.config.get('server.port', 1337)}`,
                    },
                    maxBuffer: 1024 * 1024 * 10, // 10MB buffer for logs
                  }, (error, stdout, stderr) => {
                    if (error) {
                      strapi.log.error(`[TERYT] Python script error: ${error.message}`);
                      return resolve({ success: false, error: error.message, stderr, stdout });
                    }
                    strapi.log.info(`[TERYT] Python script output: ${stdout}`);
                    resolve({ success: true, stdout, stderr });
                  });
                });
              },

              /**
               * Get import status/stats
               */
  async getStats() {
    const [states, districts, boroughs, cities, streets] = await Promise.all([
      strapi.db.query('api::location-state.location-state').count(),
      strapi.db.query('api::location-district.location-district').count(),
      strapi.db.query('api::location-borough.location-borough').count(),
      strapi.db.query('api::location-city.location-city').count(),
      strapi.db.query('api::location-street.location-street').count(),
    ]);

    return { states, districts, boroughs, cities, streets };
  },
});
