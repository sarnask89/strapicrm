#!/usr/bin/env node

/**
 * Skrypt do pełnej synchronizacji słowników GUS
 * 1. Pobiera pliki z GUS
 * 2. Synchronizuje z bazą danych
 * 
 * Użycie:
 *   node scripts/sync-gus-dictionaries-complete.js [--force] [--skip-download]
 */

const path = require('path');
const strapiPath = path.join(__dirname, '..');

async function syncDictionaries() {
  const Strapi = require('@strapi/strapi');
  const strapi = await Strapi({ distDir: strapiPath }).load();
  
  try {
    const args = process.argv.slice(2);
    const forceUpdate = args.includes('--force');
    const skipDownload = args.includes('--skip-download');
    
    console.log('=== Pełna Synchronizacja Słowników GUS ===\n');
    
    // Krok 1: Pobierz pliki z GUS (jeśli nie pominięto)
    if (!skipDownload) {
      console.log('Krok 1: Pobieranie plików z GUS...');
      const downloadService = strapi.service('api::address-dictionaries.gus-downloader');
      
      if (downloadService) {
        const downloadResult = await downloadService.downloadAll(forceUpdate);
        console.log('Wynik pobierania:');
        console.log('  TERC:', downloadResult.results.terc.success ? '✓' : '✗', downloadResult.results.terc.message || downloadResult.results.terc.error);
        console.log('  SIMC:', downloadResult.results.simc.success ? '✓' : '✗', downloadResult.results.simc.message || downloadResult.results.simc.error);
        console.log('  ULIC:', downloadResult.results.ulic.success ? '✓' : '✗', downloadResult.results.ulic.message || downloadResult.results.ulic.error);
        console.log('');
      } else {
        console.log('⚠ Serwis pobierania nie jest dostępny, pomijam krok 1\n');
      }
    } else {
      console.log('Pomijam pobieranie plików (--skip-download)\n');
    }
    
    // Krok 2: Synchronizuj z bazą danych
    console.log('Krok 2: Synchronizacja z bazą danych...');
    const syncService = strapi.service('api::uke-dictionary.uke-dictionary-sync');
    
    if (syncService) {
      const syncResult = await syncService.syncAllFromFiles(forceUpdate);
      console.log('Wynik synchronizacji:');
      if (syncResult.results.terc) {
        console.log('  TERC:', syncResult.results.terc.success ? '✓' : '✗');
        if (syncResult.results.terc.stats) {
          console.log('    Utworzono:', syncResult.results.terc.stats.created);
          console.log('    Zaktualizowano:', syncResult.results.terc.stats.updated);
          console.log('    Pominięto:', syncResult.results.terc.stats.skipped);
        }
      }
      if (syncResult.results.simc) {
        console.log('  SIMC:', syncResult.results.simc.success ? '✓' : '✗');
        if (syncResult.results.simc.stats) {
          console.log('    Utworzono:', syncResult.results.simc.stats.created);
          console.log('    Zaktualizowano:', syncResult.results.simc.stats.updated);
          console.log('    Pominięto:', syncResult.results.simc.stats.skipped);
        }
      }
      if (syncResult.results.ulic) {
        console.log('  ULIC:', syncResult.results.ulic.success ? '✓' : '✗');
        if (syncResult.results.ulic.stats) {
          console.log('    Utworzono:', syncResult.results.ulic.stats.created);
          console.log('    Zaktualizowano:', syncResult.results.ulic.stats.updated);
          console.log('    Pominięto:', syncResult.results.ulic.stats.skipped);
        }
      }
      console.log('');
    } else {
      console.log('⚠ Serwis synchronizacji nie jest dostępny\n');
    }
    
    // Krok 3: Statystyki
    console.log('Krok 3: Statystyki słowników w bazie danych...');
    if (syncService) {
      const stats = await syncService.getDictionaryStats();
      console.log('TERC:');
      console.log('  Łącznie:', stats.terc.total);
      console.log('  Aktywne:', stats.terc.active);
      console.log('  Ostatnia synchronizacja:', stats.terc.lastSync || 'brak');
      console.log('SIMC:');
      console.log('  Łącznie:', stats.simc.total);
      console.log('  Aktywne:', stats.simc.active);
      console.log('ULIC:');
      console.log('  Łącznie:', stats.ulic.total);
      console.log('  Aktywne:', stats.ulic.active);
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

syncDictionaries();





