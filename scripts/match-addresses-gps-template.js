/**
 * Address & GPS Matching Script Template
 * 
 * Matches addresses from large file (40MB+) with customer records
 * and updates GPS coordinates (lat/lon fields)
 * 
 * Usage:
 *   node scripts/match-addresses-gps.js <address-file-path>
 * 
 * Requirements:
 *   - Address file with GPS coordinates (CSV/JSON/Excel)
 *   - Customer records in Strapi database
 *   - Customer schema has lat/lon fields (decimal)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Configuration
const ADDRESS_FILE_PATH = process.argv[2] || './data/addresses-with-gps.csv';
const MATCHING_STRATEGY = 'fuzzy'; // 'exact', 'fuzzy', 'gps', 'component'

/**
 * Load address file and parse addresses with GPS coordinates
 * Supports streaming for large files (40MB+)
 */
async function loadAddressFile(filePath) {
  console.log(`📂 Loading address file: ${filePath}`);
  
  const addresses = [];
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let lineNumber = 0;
  let header = null;

  for await (const line of rl) {
    lineNumber++;
    
    if (lineNumber === 1) {
      // Parse header
      header = line.split(',').map(h => h.trim());
      console.log(`📋 Header fields: ${header.join(', ')}`);
      continue;
    }

    // Parse CSV line (adjust for your file format)
    const values = line.split(',');
    const addressData = {};
    
    header.forEach((field, index) => {
      addressData[field] = values[index]?.trim() || '';
    });

    addresses.push(addressData);
    
    if (lineNumber % 10000 === 0) {
      console.log(`   Processed ${lineNumber} lines...`);
    }
  }

  console.log(`✅ Loaded ${addresses.length} addresses from file`);
  return addresses;
}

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
  const matrix = [];

  for (let i = 0; i <= len1; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= len2; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + 1
        );
      }
    }
  }

  return matrix[len1][len2];
}

/**
 * Match customer address with address file entry
 */
function matchAddress(customerAddress, addressEntry, strategy = 'fuzzy') {
  const customerAddr = normalizeAddress(customerAddress);
  
  // Extract address from file entry (adjust field names based on your file)
  const fileAddress = normalizeAddress(
    addressEntry.address || 
    addressEntry.full_address ||
    `${addressEntry.street || ''} ${addressEntry.city || ''}`.trim()
  );

  switch (strategy) {
    case 'exact':
      return customerAddr === fileAddress;
    
    case 'fuzzy':
      const distance = levenshteinDistance(customerAddr, fileAddress);
      const maxLength = Math.max(customerAddr.length, fileAddress.length);
      const similarity = 1 - (distance / maxLength);
      return similarity > 0.85; // 85% similarity threshold
    
    case 'component':
      // Match by components (street, city, postal code)
      const customerCity = normalizeAddress(customerAddress.split(',')[1] || '');
      const fileCity = normalizeAddress(addressEntry.city || '');
      return customerCity === fileCity;
    
    default:
      return false;
  }
}

/**
 * Main function to match addresses and update GPS coordinates
 */
async function matchAddressesWithGPS() {
  try {
    console.log('🔄 Starting address matching process...\n');

    // Step 1: Load address file
    if (!fs.existsSync(ADDRESS_FILE_PATH)) {
      console.error(`❌ Address file not found: ${ADDRESS_FILE_PATH}`);
      console.log('\nUsage: node scripts/match-addresses-gps.js <address-file-path>');
      process.exit(1);
    }

    const addressEntries = await loadAddressFile(ADDRESS_FILE_PATH);
    
    if (addressEntries.length === 0) {
      console.error('❌ No addresses found in file');
      process.exit(1);
    }

    // Step 2: Get customers from Strapi
    // TODO: Replace with actual Strapi API call or DB query
    console.log('\n📊 Fetching customers from database...');
    // const customers = await strapi.entityService.findMany('api::customer.customer', {
    //   fields: ['id', 'address', 'city', 'postalCode', 'lat', 'lon'],
    // });

    // For now, placeholder
    console.log('⚠️  TODO: Connect to Strapi and fetch customers');
    
    // Step 3: Match addresses
    console.log('\n🔍 Matching addresses...');
    let matched = 0;
    let updated = 0;
    let unmatched = 0;

    // TODO: Implement matching logic
    // for (const customer of customers) {
    //   const match = addressEntries.find(addr => 
    //     matchAddress(customer.address, addr, MATCHING_STRATEGY)
    //   );
    //   
    //   if (match) {
    //     matched++;
    //     // Update customer with GPS coordinates
    //     // await strapi.entityService.update('api::customer.customer', customer.id, {
    //     //   data: {
    //     //     lat: parseFloat(match.lat || match.latitude),
    //     //     lon: parseFloat(match.lon || match.longitude),
    //     //   },
    //     // });
    //     updated++;
    //   } else {
    //     unmatched++;
    //   }
    // }

    // Step 4: Generate report
    console.log('\n✅ Matching complete!');
    console.log(`   Matched: ${matched}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Unmatched: ${unmatched}`);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  matchAddressesWithGPS();
}

module.exports = { matchAddressesWithGPS, loadAddressFile, matchAddress };








