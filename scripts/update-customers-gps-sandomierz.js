#!/usr/bin/env node

/**
 * Update Customer GPS Coordinates from PITMAP Data (Sandomierz)
 * 
 * Matches customer addresses with PITMAP addresses and updates GPS coordinates (lat/lon)
 * Uses filtered Sandomierz CSV file for efficient processing
 * 
 * Usage:
 *   node scripts/update-customers-gps-sandomierz.js [csv-file-path]
 * 
 * Example:
 *   node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv
 * 
 * Environment variables:
 *   PITMAP_CSV_FILE - Path to filtered CSV file (default: data/pitmap-sandomierz.csv)
 *   API_URL - Strapi API URL (default: http://localhost:1337/api)
 *   JWT_TOKEN - Optional JWT token for authentication
 */

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const http = require('http');

const CSV_FILE_PATH = process.argv[2] || process.env.PITMAP_CSV_FILE || path.join(__dirname, '..', 'data', 'pitmap-sandomierz.csv');
const API_URL = process.env.API_URL || 'http://localhost:1337/api';
const JWT_TOKEN = process.env.JWT_TOKEN || '';

// Debug logging configuration
const DEBUG_LOG_ENDPOINT = 'http://127.0.0.1:7242/ingest/feb1a53f-b42d-4707-9d73-6a166e2d5e02';
const SESSION_ID = `update-gps-${Date.now()}`;
const RUN_ID = `run-${Date.now()}`;

/**
 * Debug log helper (non-blocking)
 */
function debugLog(hypothesisId, location, message, data = {}) {
  const logEntry = {
    sessionId: SESSION_ID,
    runId: RUN_ID,
    hypothesisId,
    location,
    message,
    data,
    timestamp: Date.now(),
  };
  
  fetch(DEBUG_LOG_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(logEntry),
  }).catch(() => {}); // Silently fail if logging endpoint unavailable
}

// Statistics
let stats = {
  addressesLoaded: 0,
  customersProcessed: 0,
  matched: 0,
  updated: 0,
  failed: 0,
  errors: [],
};

/**
 * Helper function to make HTTP requests
 */
function makeRequest(method, endpoint, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${API_URL}${endpoint}`);
    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (JWT_TOKEN) {
      options.headers['Authorization'] = `Bearer ${JWT_TOKEN}`;
    }

    // #region agent log
    const requestStartTime = Date.now();
    debugLog('B', 'update-customers-gps-sandomierz.js:48', 'HTTP request started', { 
      method, 
      hostname: url.hostname, 
      port: options.port, 
      path: options.path,
      hasAuth: !!JWT_TOKEN 
    });
    // #endregion

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        // #region agent log
        const requestDuration = Date.now() - requestStartTime;
        debugLog('B', 'update-customers-gps-sandomierz.js:65', 'HTTP response received', { 
          method, 
          endpoint, 
          statusCode: res.statusCode, 
          duration: requestDuration,
          bodyLength: body.length 
        });
        // #endregion
        
        try {
          const parsed = JSON.parse(body);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            // #region agent log
            debugLog('B', 'update-customers-gps-sandomierz.js:72', 'HTTP request successful', { method, endpoint, statusCode: res.statusCode });
            // #endregion
            resolve(parsed);
          } else {
            // #region agent log
            debugLog('B', 'update-customers-gps-sandomierz.js:76', 'HTTP request failed', { 
              method, 
              endpoint, 
              statusCode: res.statusCode, 
              errorMessage: parsed.error?.message || body.substring(0, 200) 
            });
            debugLog('E', 'update-customers-gps-sandomierz.js:76', 'API update error', { 
              statusCode: res.statusCode, 
              error: parsed.error || body.substring(0, 200) 
            });
            // #endregion
            reject(new Error(`HTTP ${res.statusCode}: ${parsed.error?.message || body}`));
          }
        } catch (e) {
          // #region agent log
          debugLog('B', 'update-customers-gps-sandomierz.js:84', 'HTTP response parse error', { method, endpoint, parseError: e.message, bodyLength: body.length });
          // #endregion
          resolve({ raw: body, statusCode: res.statusCode });
        }
      });
    });

    req.on('error', (error) => {
      // #region agent log
      debugLog('B', 'update-customers-gps-sandomierz.js:91', 'HTTP request connection error', { method, endpoint, errorMessage: error.message, errorCode: error.code });
      // #endregion
      reject(error);
    });
    if (data) {
      req.write(JSON.stringify({ data }));
    }
    req.end();
  });
}

/**
 * Normalize string for matching (lowercase, trim, remove special chars)
 */
function normalizeString(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/[.,;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract street name from customer address field
 */
function extractStreetName(address) {
  if (!address) return '';
  
  // Try to extract street name (usually first part before comma or number)
  const parts = address.split(',').map(p => p.trim());
  if (parts.length > 0) {
    // Remove building numbers and apartment numbers
    let street = parts[0]
      .replace(/\d+\/?\d*[a-z]?/g, '') // Remove building numbers
      .trim();
    return normalizeString(street);
  }
  
  return normalizeString(address);
}

/**
 * Extract building number from customer address or building field
 */
function extractBuildingNumber(customer) {
  // Try building field first
  if (customer.building) {
    return normalizeString(customer.building);
  }
  
  // Try to extract from address field
  if (customer.address) {
    const match = customer.address.match(/(\d+\/?\d*[a-z]?)/);
    if (match && match[1]) {
      return normalizeString(match[1]);
    }
  }
  
  return '';
}

/**
 * Match customer address with PITMAP entry
 */
function matchAddress(customer, pitmapEntry) {
  // #region agent log
  const matchStartData = {
    customerId: customer.id,
    customerCity: customer.city,
    customerAddress: customer.address,
    customerBuilding: customer.building,
    pitmapStreet: pitmapEntry.ULICA,
    pitmapBuilding: pitmapEntry.NUMERPORZADKOWY,
  };
  debugLog('C', 'update-customers-gps-sandomierz.js:142', 'Address matching started', matchStartData);
  debugLog('F', 'update-customers-gps-sandomierz.js:142', 'Customer data structure check', { 
    customerId: customer.id,
    hasAddress: !!customer.address,
    hasCity: !!customer.city,
    hasBuilding: !!customer.building,
    addressType: typeof customer.address,
  });
  // #endregion
  
  // Must be in Sandomierz
  const normalizedCity = normalizeString(customer.city);
  if (normalizedCity !== 'sandomierz') {
    // #region agent log
    debugLog('C', 'update-customers-gps-sandomierz.js:149', 'City mismatch', { customerCity: customer.city, normalizedCity });
    // #endregion
    return false;
  }

  // Extract street names
  const customerStreet = extractStreetName(customer.address);
  const pitmapStreet = normalizeString(pitmapEntry.ULICA || '');

  // Extract building numbers
  const customerBuilding = extractBuildingNumber(customer);
  const pitmapBuilding = normalizeString(pitmapEntry.NUMERPORZADKOWY || '');

  // #region agent log
  debugLog('C', 'update-customers-gps-sandomierz.js:161', 'Street and building extracted', {
    customerStreet,
    pitmapStreet,
    customerBuilding,
    pitmapBuilding,
  });
  // #endregion

  // Match by street name (exact match)
  const streetMatch = customerStreet === pitmapStreet;

  // Match by building number (if available)
  const buildingMatch = customerBuilding && pitmapBuilding
    ? customerBuilding === pitmapBuilding
    : true; // If one is missing, don't fail on building match

  // #region agent log
  debugLog('C', 'update-customers-gps-sandomierz.js:174', 'Matching comparison', {
    customerId: customer.id,
    streetMatch,
    buildingMatch,
    finalMatch: streetMatch && buildingMatch,
  });
  // #endregion

  return streetMatch && buildingMatch;
}

/**
 * Extract GPS coordinates from PITMAP entry
 */
function extractGPS(pitmapEntry) {
  // #region agent log
  const rawLat = pitmapEntry.SZEROKOSC_GEOGRAFICZNA || pitmapEntry['SZEROKOSC_GEOGRAFICZNA'];
  const rawLon = pitmapEntry.DLUGOSC_GEOGRAFICZNA || pitmapEntry['DLUGOSC_GEOGRAFICZNA'];
  debugLog('D', 'update-customers-gps-sandomierz.js:170', 'GPS extraction started', {
    rawLat,
    rawLon,
    rawLatType: typeof rawLat,
    rawLonType: typeof rawLon,
  });
  // #endregion
  
  const lat = parseFloat(rawLat);
  const lon = parseFloat(rawLon);

  // Validate GPS coordinates (Poland bounds, Sandomierz approximate bounds)
  if (isNaN(lat) || isNaN(lon)) {
    // #region agent log
    debugLog('D', 'update-customers-gps-sandomierz.js:180', 'GPS parsing failed', { rawLat, rawLon, parsedLat: lat, parsedLon: lon });
    // #endregion
    return null;
  }

  // Sandomierz bounds: lat ~50.65-50.75, lon ~21.65-21.80
  if (lat < 50.6 || lat > 50.8 || lon < 21.6 || lon > 21.9) {
    // #region agent log
    debugLog('D', 'update-customers-gps-sandomierz.js:186', 'GPS coordinates out of bounds', { lat, lon });
    // #endregion
    console.warn(`⚠️  GPS coordinates out of Sandomierz bounds: ${lat}, ${lon}`);
    // Don't reject, but warn
  }

  // #region agent log
  debugLog('D', 'update-customers-gps-sandomierz.js:192', 'GPS extraction successful', { lat, lon });
  // #endregion

  return { lat, lon };
}

/**
 * Load PITMAP CSV file
 */
async function loadPITMAPAddresses(filePath) {
  // #region agent log
  debugLog('A', 'update-customers-gps-sandomierz.js:192', 'Loading PITMAP CSV file', { filePath });
  // #endregion
  
  console.log(`📂 Loading PITMAP address file: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    // #region agent log
    debugLog('A', 'update-customers-gps-sandomierz.js:198', 'PITMAP CSV file not found', { filePath });
    // #endregion
    throw new Error(`File not found: ${filePath}`);
  }

  const fileSize = fs.statSync(filePath).size;
  console.log(`📊 File size: ${(fileSize / 1024).toFixed(2)} KB`);

  const addresses = [];
  const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let lineNumber = 0;
  let headerFields = null;

  for await (const line of rl) {
    lineNumber++;
    
    if (lineNumber === 1) {
      // Parse header
      // #region agent log
      debugLog('A', 'update-customers-gps-sandomierz.js:215', 'Parsing PITMAP CSV header', { rawLine: line.substring(0, 100) });
      // #endregion
      
      headerFields = line.split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      
      // #region agent log
      debugLog('A', 'update-customers-gps-sandomierz.js:219', 'PITMAP header fields extracted', { fieldCount: headerFields.length, fields: headerFields });
      // #endregion
      
      console.log(`📋 Header fields (${headerFields.length}): ${headerFields.slice(0, 5).join(', ')}...`);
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
    if (gps && gps.lat && gps.lon) {
      addresses.push(addressData);
    } else if (lineNumber <= 10) {
      // #region agent log
      debugLog('D', 'update-customers-gps-sandomierz.js:232', 'Address skipped - no valid GPS', { lineNumber, ulica: addressData.ULICA });
      // #endregion
    }
  }

  console.log(`✅ Loaded ${addresses.length} addresses with GPS coordinates`);
  return addresses;
}

/**
 * Fetch customers from API (Sandomierz only)
 */
async function fetchCustomers(page = 1, pageSize = 100) {
  const endpoint = `/customers?filters[city][$containsi]=Sandomierz&pagination[page]=${page}&pagination[pageSize]=${pageSize}`;
  const response = await makeRequest('GET', endpoint);
  return response;
}

/**
 * Update customer GPS coordinates
 */
async function updateCustomerGPS(customerId, gps) {
  try {
    // #region agent log
    debugLog('E', 'update-customers-gps-sandomierz.js:252', 'Customer GPS update started', { customerId, lat: gps.lat, lon: gps.lon });
    // #endregion
    
    await makeRequest('PUT', `/customers/${customerId}`, {
      lat: gps.lat,
      lon: gps.lon,
    });
    
    // #region agent log
    debugLog('E', 'update-customers-gps-sandomierz.js:259', 'Customer GPS update successful', { customerId });
    // #endregion
    
    return true;
  } catch (error) {
    // #region agent log
    debugLog('E', 'update-customers-gps-sandomierz.js:264', 'Customer GPS update failed', { customerId, errorMessage: error.message });
    // #endregion
    stats.errors.push({ customerId, error: error.message });
    return false;
  }
}

/**
 * Main function
 */
async function updateCustomersGPS() {
  const startTime = Date.now();
  
  try {
    // #region agent log
    debugLog('G', 'update-customers-gps-sandomierz.js:269', 'GPS update script started', { apiUrl: API_URL, csvFile: CSV_FILE_PATH, hasAuth: !!JWT_TOKEN });
    // #endregion
    
    console.log('🔄 Starting GPS coordinate update for Sandomierz customers...');
    console.log(`API URL: ${API_URL}`);
    console.log(`CSV File: ${CSV_FILE_PATH}`);
    console.log('');

    // Step 1: Load PITMAP addresses
    const pitmapAddresses = await loadPITMAPAddresses(CSV_FILE_PATH);
    stats.addressesLoaded = pitmapAddresses.length;
    
    if (pitmapAddresses.length === 0) {
      console.error('❌ No addresses with GPS coordinates found in file');
      process.exit(1);
    }

    console.log('');

    // Step 2: Fetch customers (paginated)
    console.log('📊 Fetching customers from Sandomierz...');
    let page = 1;
    const pageSize = 100;
    let totalCustomers = 0;
    let allCustomers = [];

    while (true) {
      const response = await fetchCustomers(page, pageSize);
      const customers = response.data || [];
      
      if (customers.length === 0) {
        break;
      }

      allCustomers = allCustomers.concat(customers);
      totalCustomers = response.meta?.pagination?.total || allCustomers.length;

      console.log(`   Fetched page ${page}: ${customers.length} customers (total: ${allCustomers.length})`);

      if (customers.length < pageSize) {
        break;
      }

      page++;
    }

    console.log(`✅ Total customers in Sandomierz: ${allCustomers.length}`);
    console.log('');

    if (allCustomers.length === 0) {
      console.log('⚠️  No customers found in Sandomierz');
      process.exit(0);
    }

    // Step 3: Match and update (optimized - process in batches to avoid memory issues)
    console.log('🔄 Matching addresses and updating GPS coordinates...');
    console.log('');
    
    // Create a lookup map for faster matching (street name -> addresses)
    console.log('📋 Creating address lookup index...');
    const addressLookup = new Map();
    for (const pitmapAddr of pitmapAddresses) {
      const streetKey = normalizeString(pitmapAddr.ULICA || '');
      if (!addressLookup.has(streetKey)) {
        addressLookup.set(streetKey, []);
      }
      addressLookup.get(streetKey).push(pitmapAddr);
    }
    console.log(`✅ Created lookup index with ${addressLookup.size} unique streets`);
    console.log('');

    // Process customers in smaller batches to avoid memory issues
    const BATCH_SIZE = 50;
    for (let i = 0; i < allCustomers.length; i += BATCH_SIZE) {
      const batch = allCustomers.slice(i, i + BATCH_SIZE);
      
      for (const customer of batch) {
        stats.customersProcessed++;

        // Find matching PITMAP address using lookup
        let matched = null;
        const customerStreet = extractStreetName(customer.address);
        const candidateAddresses = addressLookup.get(customerStreet) || [];
        
        for (const pitmapAddr of candidateAddresses) {
          if (matchAddress(customer, pitmapAddr)) {
            matched = pitmapAddr;
            break;
          }
        }

        if (matched) {
          stats.matched++;
          const gps = extractGPS(matched);
          
          if (gps) {
            // Use documentId for Strapi 5.x, fallback to id
            const customerUpdateId = customer.documentId || customer.id;
            const updated = await updateCustomerGPS(customerUpdateId, gps);
            if (updated) {
              stats.updated++;
              process.stdout.write(`\r   Processed: ${stats.customersProcessed}/${allCustomers.length} | Matched: ${stats.matched} | Updated: ${stats.updated}`);
            } else {
              stats.failed++;
            }
          } else {
            // #region agent log
            debugLog('D', 'update-customers-gps-sandomierz.js:341', 'GPS extraction returned null for matched address', { customerId: customer.id });
            // #endregion
          }
        } else if (stats.customersProcessed <= 5) {
          // #region agent log
          debugLog('C', 'update-customers-gps-sandomierz.js:346', 'No match found for customer', { 
            customerId: customer.id, 
            customerAddress: customer.address, 
            customerBuilding: customer.building 
          });
          // #endregion
        }

        // Small delay to avoid overwhelming the API
        if (stats.customersProcessed % 10 === 0) {
          // #region agent log
          debugLog('G', 'update-customers-gps-sandomierz.js:353', 'Processing progress', { 
            processed: stats.customersProcessed, 
            total: allCustomers.length, 
            matched: stats.matched, 
            updated: stats.updated,
            elapsed: Date.now() - startTime 
          });
          // #endregion
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      // Clear processed batch from memory (help GC)
      if (i % (BATCH_SIZE * 10) === 0) {
        if (global.gc) {
          global.gc();
        }
      }
    }
    
    // #region agent log
    debugLog('G', 'update-customers-gps-sandomierz.js:363', 'GPS update script completed', { 
      totalTime: Date.now() - startTime,
      customersProcessed: stats.customersProcessed,
      matched: stats.matched,
      updated: stats.updated,
      failed: stats.failed,
    });
    // #endregion

    console.log('\n');
    console.log('✅ Update complete!');
    console.log('');
    console.log('📊 Statistics:');
    console.log(`   Addresses loaded: ${stats.addressesLoaded}`);
    console.log(`   Customers processed: ${stats.customersProcessed}`);
    console.log(`   Matched: ${stats.matched}`);
    console.log(`   Updated: ${stats.updated}`);
    console.log(`   Failed: ${stats.failed}`);
    console.log('');

    if (stats.errors.length > 0) {
      console.log(`⚠️  Errors (${stats.errors.length}):`);
      stats.errors.slice(0, 10).forEach(err => {
        console.log(`   Customer ${err.customerId}: ${err.error}`);
      });
      if (stats.errors.length > 10) {
        console.log(`   ... and ${stats.errors.length - 10} more errors`);
      }
      console.log('');
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// Run update
updateCustomersGPS();
