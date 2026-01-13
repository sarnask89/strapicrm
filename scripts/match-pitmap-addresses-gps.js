/**
 * PITMAP Address & GPS Matching Script
 * 
 * Matches addresses from PITMAP CSV file with customer records
 * and updates GPS coordinates (lat/lon fields)
 * 
 * Usage:
 *   node scripts/match-pitmap-addresses-gps.js <csv-file-path>
 * 
 * Example:
 *   node scripts/match-pitmap-addresses-gps.js /home/sarnask8/Dokumenty/świętokrzyskie.csv
 * 
 * Requirements:
 *   - PITMAP CSV file with addresses and GPS coordinates
 *   - Strapi running or use entityService
 *   - Customer records in database
 */

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const strapi = require('@strapi/strapi');

// Configuration
const CSV_FILE_PATH = process.argv[2] || process.env.PITMAP_CSV_FILE || './data/świętokrzyskie.csv';
const MATCHING_STRATEGY = process.env.MATCHING_STRATEGY || 'fuzzy'; // 'exact', 'fuzzy', 'component'
const SIMILARITY_THRESHOLD = parseFloat(process.env.SIMILARITY_THRESHOLD || '0.85');

// Statistics
let stats = {
  addressesLoaded: 0,
  customersProcessed: 0,
  matched: 0,
  updated: 0,
  unmatched: 0,
  errors: 0,
};

/**
 * Normalize address string for matching
 */
function normalizeAddress(address) {
  if (!address) return '';
  
  return address
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,;:]/g, '')
    .trim();
}

/**
 * Calculate Levenshtein distance (fuzzy matching)
 */
function levenshteinDistance(str1, str2) {
  const len1 = str1.length;
  const len2 = str2.length;
  
  if (len1 === 0) return len2;
  if (len2 === 0) return len1;
  
  const matrix = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));
  
  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;
  
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  
  return matrix[len1][len2];
}

/**
 * Calculate similarity score (0-1)
 */
function calculateSimilarity(str1, str2) {
  const distance = levenshteinDistance(str1, str2);
  const maxLength = Math.max(str1.length, str2.length);
  return maxLength > 0 ? 1 - (distance / maxLength) : 0;
}

/**
 * Match customer address with PITMAP address entry
 */
function matchAddress(customerAddress, pitmapEntry, strategy = 'fuzzy') {
  const customerAddr = normalizeAddress(customerAddress);
  
  // Extract address from PITMAP entry
  // Common field names in Polish address data:
  const addressFields = [
    'adres', 'address', 'full_address', 'ulica', 'street',
    'adres_pełny', 'adres_pelny', 'adres_pelniony'
  ];
  
  let pitmapAddress = '';
  for (const field of addressFields) {
    if (pitmapEntry[field]) {
      pitmapAddress = normalizeAddress(pitmapEntry[field]);
      break;
    }
  }
  
  // If no direct address field, try to construct from components
  if (!pitmapAddress) {
    const parts = [
      pitmapEntry['ulica'] || pitmapEntry['street'],
      pitmapEntry['miasto'] || pitmapEntry['city'],
      pitmapEntry['kod_pocztowy'] || pitmapEntry['postal_code'] || pitmapEntry['postalCode']
    ].filter(Boolean);
    pitmapAddress = normalizeAddress(parts.join(' '));
  }

  switch (strategy) {
    case 'exact':
      return customerAddr === pitmapAddress;
    
    case 'fuzzy':
      const similarity = calculateSimilarity(customerAddr, pitmapAddress);
      return similarity >= SIMILARITY_THRESHOLD;
    
    case 'component':
      // Match by city and postal code
      const customerCity = normalizeAddress(
        customerAddress.split(',')[1]?.trim() || 
        customerAddress.split(' ').slice(-2)[0] || ''
      );
      const pitmapCity = normalizeAddress(
        pitmapEntry['miasto'] || 
        pitmapEntry['city'] || 
        pitmapEntry['miejscowosc'] || ''
      );
      return customerCity && pitmapCity && customerCity === pitmapCity;
    
    default:
      return false;
  }
}

/**
 * Extract GPS coordinates from PITMAP entry
 */
function extractGPS(pitmapEntry) {
  // Common field names for GPS coordinates
  const latFields = ['lat', 'latitude', 'szerokosc', 'szerokość', 'y', 'Y'];
  const lonFields = ['lon', 'longitude', 'dlugosc', 'długość', 'x', 'X'];
  
  let lat = null;
  let lon = null;
  
  for (const field of latFields) {
    if (pitmapEntry[field] && !isNaN(parseFloat(pitmapEntry[field]))) {
      lat = parseFloat(pitmapEntry[field]);
      break;
    }
  }
  
  for (const field of lonFields) {
    if (pitmapEntry[field] && !isNaN(parseFloat(pitmapEntry[field]))) {
      lon = parseFloat(pitmapEntry[field]);
      break;
    }
  }
  
  // Validate GPS coordinates (Poland bounds)
  if (lat !== null && (lat < 49 || lat > 55)) lat = null; // Poland latitude: ~49-55
  if (lon !== null && (lon < 14 || lon > 25)) lon = null; // Poland longitude: ~14-25
  
  return { lat, lon };
}

/**
 * Load PITMAP CSV file and parse addresses with GPS coordinates
 */
async function loadPITMAPAddresses(filePath) {
  console.log(`📂 Loading PITMAP address file: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  
  const fileSize = fs.statSync(filePath).size;
  console.log(`📊 File size: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);
  
  const addresses = [];
  const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let lineNumber = 0;
  let header = null;
  let headerFields = [];

  for await (const line of rl) {
    lineNumber++;
    
    if (lineNumber === 1) {
      // Parse header
      headerFields = line.split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      header = headerFields;
      console.log(`📋 Header fields (${headerFields.length}): ${headerFields.slice(0, 10).join(', ')}${headerFields.length > 10 ? '...' : ''}`);
      continue;
    }

    // Parse CSV line
    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const addressData = {};
    
    headerFields.forEach((field, index) => {
      addressData[field] = values[index] || '';
    });

    // Only add if has GPS coordinates
    const gps = extractGPS(addressData);
    if (gps.lat !== null && gps.lon !== null) {
      addresses.push(addressData);
    }
    
    if (lineNumber % 10000 === 0) {
      console.log(`   Processed ${lineNumber} lines, found ${addresses.length} addresses with GPS...`);
    }
  }

  console.log(`✅ Loaded ${addresses.length} addresses with GPS coordinates from ${lineNumber - 1} lines`);
  return addresses;
}

/**
 * Main function to match addresses and update GPS coordinates
 */
async function matchAddressesWithGPS() {
  const app = await strapi({ distDir: path.join(__dirname, '..', 'dist') }).load();
  
  try {
    console.log('🔄 Starting PITMAP address matching process...\n');

    // Step 1: Load PITMAP address file
    const pitmapAddresses = await loadPITMAPAddresses(CSV_FILE_PATH);
    stats.addressesLoaded = pitmapAddresses.length;
    
    if (pitmapAddresses.length === 0) {
      console.error('❌ No addresses with GPS coordinates found in file');
      console.log('\n💡 Tip: Check CSV file structure and GPS coordinate field names');
      process.exit(1);
    }

    // Step 2: Get customers from database
    console.log('\n📊 Fetching customers from database...');
    const customers = await app.db.query('api::customer.customer').findMany({
      select: ['id', 'address', 'city', 'postalCode', 'lat', 'lon'],
      limit: 100000, // Adjust if needed
    });
    
    console.log(`✅ Found ${customers.length} customers to process`);
    stats.customersProcessed = customers.length;

    // Step 3: Match addresses
    console.log(`\n🔍 Matching addresses (strategy: ${MATCHING_STRATEGY})...`);
    console.log(`   Similarity threshold: ${SIMILARITY_THRESHOLD}\n`);

    const updates = [];
    let processed = 0;

    for (const customer of customers) {
      processed++;
      
      // Skip if already has GPS coordinates
      if (customer.lat && customer.lon) {
        continue;
      }

      if (!customer.address) {
        continue;
      }

      // Find matching PITMAP address
      let bestMatch = null;
      let bestScore = 0;

      for (const pitmapAddr of pitmapAddresses) {
        if (matchAddress(customer.address, pitmapAddr, MATCHING_STRATEGY)) {
          const score = MATCHING_STRATEGY === 'fuzzy' 
            ? calculateSimilarity(
                normalizeAddress(customer.address),
                normalizeAddress(pitmapAddr['adres'] || pitmapAddr['address'] || '')
              )
            : 1;
          
          if (score > bestScore) {
            bestScore = score;
            bestMatch = pitmapAddr;
          }
        }
      }

      if (bestMatch) {
        const gps = extractGPS(bestMatch);
        if (gps.lat !== null && gps.lon !== null) {
          updates.push({
            customerId: customer.id,
            lat: gps.lat,
            lon: gps.lon,
            score: bestScore,
          });
          stats.matched++;
        }
      } else {
        stats.unmatched++;
      }

      if (processed % 100 === 0) {
        console.log(`   Processed ${processed}/${customers.length} customers, matched: ${stats.matched}, unmatched: ${stats.unmatched}`);
      }
    }

    // Step 4: Update customers with GPS coordinates
    console.log(`\n📝 Updating ${updates.length} customers with GPS coordinates...`);
    
    for (const update of updates) {
      try {
        await app.db.query('api::customer.customer').update({
          where: { id: update.customerId },
          data: {
            lat: update.lat,
            lon: update.lon,
          },
        });
        stats.updated++;
      } catch (error) {
        console.error(`❌ Error updating customer ${update.customerId}:`, error.message);
        stats.errors++;
      }
    }

    // Step 5: Generate report
    console.log('\n✅ Matching complete!');
    console.log('📊 Statistics:');
    console.log(`   PITMAP addresses loaded: ${stats.addressesLoaded}`);
    console.log(`   Customers processed: ${stats.customersProcessed}`);
    console.log(`   Matched: ${stats.matched}`);
    console.log(`   Updated: ${stats.updated}`);
    console.log(`   Unmatched: ${stats.unmatched}`);
    console.log(`   Errors: ${stats.errors}`);
    console.log(`   Match rate: ${((stats.matched / stats.customersProcessed) * 100).toFixed(2)}%`);

    await app.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    await app.destroy();
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  matchAddressesWithGPS();
}

module.exports = { matchAddressesWithGPS, loadPITMAPAddresses, extractGPS, matchAddress };

