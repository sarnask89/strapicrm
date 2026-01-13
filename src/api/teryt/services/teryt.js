'use strict';

const axios = require('axios');
const xml2js = require('xml2js');

const TERYT_URLS = {
  TERC: 'https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_pliki_pobierz/TERC_Urzedowy.xml',
  SIMC: 'https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_pliki_pobierz/SIMC_Urzedowy.xml',
  ULIC: 'https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_pliki_pobierz/ULIC_Urzedowy.xml',
};

module.exports = {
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

  async downloadXml(type) {
    const url = TERYT_URLS[type];
    if (!url) throw new Error('Unknown type: ' + type);
    
    strapi.log.info('[TERYT] Downloading ' + type + '...');
    const response = await axios.get(url, { timeout: 120000 });
    return response.data;
  },

  async parseXml(xmlData) {
    const parser = new xml2js.Parser({ explicitArray: false, mergeAttrs: true, trim: true });
    return parser.parseStringPromise(xmlData);
  },

  async importTerc() {
    const xmlData = await this.downloadXml('TERC');
    const data = await this.parseXml(xmlData);
    const rows = data?.teryt?.catalog?.row || [];
    const rowsArray = Array.isArray(rows) ? rows : [rows];
    
    let imported = { states: 0, districts: 0, boroughs: 0 };
    const stateIds = new Map();
    const districtIds = new Map();
    
    for (const row of rowsArray) {
      const woj = (row.WOJ || '').trim();
      const pow = (row.POW || '').trim();
      const gmi = (row.GMI || '').trim();
      const nazwa = (row.NAZWA || '').trim();
      const rodz = (row.RODZ || '').trim();
      
      if (!woj) continue;
      
      if (woj && !pow) {
        const existing = await strapi.db.query('api::location-state.location-state').findOne({ where: { identifier: woj } });
        let record;
        if (existing) {
          record = existing;
        } else {
          record = await strapi.db.query('api::location-state.location-state').create({
            data: { identifier: woj, name: nazwa, publishedAt: new Date() }
          });
          imported.states++;
        }
        stateIds.set(woj, record.id);
      }
      else if (woj && pow && !gmi) {
        const stateId = stateIds.get(woj);
        const key = woj + pow;
        const existing = await strapi.db.query('api::location-district.location-district').findOne({ where: { identifier: pow } });
        let record;
        if (existing) {
          record = existing;
        } else {
          record = await strapi.db.query('api::location-district.location-district').create({
            data: { identifier: pow, name: nazwa, state: stateId, publishedAt: new Date() }
          });
          imported.districts++;
        }
        districtIds.set(key, record.id);
      }
      else if (woj && pow && gmi) {
        const districtId = districtIds.get(woj + pow);
        const typeMap = { '1': 'gmina_miejska', '2': 'gmina_wiejska', '3': 'gmina_miejsko_wiejska' };
        const existing = await strapi.db.query('api::location-borough.location-borough').findOne({ where: { identifier: gmi, district: districtId } });
        if (!existing) {
          await strapi.db.query('api::location-borough.location-borough').create({
            data: { identifier: gmi, name: nazwa, type: typeMap[rodz] || 'gmina_wiejska', district: districtId, publishedAt: new Date() }
          });
          imported.boroughs++;
        }
      }
    }
    return imported;
  },

  async clearAll() {
    await strapi.db.query('api::location-street.location-street').deleteMany({});
    await strapi.db.query('api::location-city.location-city').deleteMany({});
    await strapi.db.query('api::location-borough.location-borough').deleteMany({});
    await strapi.db.query('api::location-district.location-district').deleteMany({});
    await strapi.db.query('api::location-state.location-state').deleteMany({});
    return { message: 'All cleared' };
  }
};
