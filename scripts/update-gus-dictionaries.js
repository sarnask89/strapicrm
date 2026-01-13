#!/usr/bin/env node

/**
 * Skrypt do automatycznego aktualizowania słowników GUS (TERC, SIMC, ULIC)
 * 
 * Użycie:
 *   node scripts/update-gus-dictionaries.js [--force] [--all]
 * 
 * Opcje:
 *   --force  - Wymusza pobranie nawet jeśli słowniki są aktualne
 *   --all    - Pobiera wszystkie słowniki (domyślnie)
 *   --terc   - Pobiera tylko TERC
 *   --simc   - Pobiera tylko SIMC
 *   --ulic   - Pobiera tylko ULIC
 */

const path = require('path');
const fs = require('fs');

// Zmień na ścieżkę do projektu Strapi
const strapiPath = path.join(__dirname, '..');

// Wczytaj Strapi
async function updateDictionaries() {
  const Strapi = require('@strapi/strapi');
  const strapi = await Strapi({ distDir: strapiPath }).load();
  
  try {
    const args = process.argv.slice(2);
    const forceUpdate = args.includes('--force');
    const downloadAll = args.includes('--all') || (!args.includes('--terc') && !args.includes('--simc') && !args.includes('--ulic'));
    
    const service = strapi.service('api::address-dictionaries.gus-downloader');
    
    console.log('=== Aktualizacja słowników GUS ===\n');
    
    if (downloadAll) {
      console.log('Pobieranie wszystkich słowników...');
      const result = await service.downloadAll(forceUpdate);
      console.log('\n=== Wyniki ===');
      console.log('TERC:', result.results.terc.success ? '✓' : '✗', result.results.terc.message || result.results.terc.error);
      console.log('SIMC:', result.results.simc.success ? '✓' : '✗', result.results.simc.message || result.results.simc.error);
      console.log('ULIC:', result.results.ulic.success ? '✓' : '✗', result.results.ulic.message || result.results.ulic.error);
    } else {
      if (args.includes('--terc')) {
        console.log('Pobieranie TERC...');
        const result = await service.downloadTerc(forceUpdate);
        console.log('Wynik:', result.success ? '✓' : '✗', result.message || result.error);
      }
      
      if (args.includes('--simc')) {
        console.log('Pobieranie SIMC...');
        const result = await service.downloadSimc(forceUpdate);
        console.log('Wynik:', result.success ? '✓' : '✗', result.message || result.error);
      }
      
      if (args.includes('--ulic')) {
        console.log('Pobieranie ULIC...');
        const result = await service.downloadUlic(forceUpdate);
        console.log('Wynik:', result.success ? '✓' : '✗', result.message || result.error);
      }
    }
    
    console.log('\n=== Zakończono ===');
    
    await strapi.destroy();
    process.exit(0);
  } catch (error) {
    console.error('Błąd:', error);
    await strapi.destroy();
    process.exit(1);
  }
}

updateDictionaries();





