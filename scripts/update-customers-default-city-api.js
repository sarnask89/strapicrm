/**
 * Script to update all customers with default city and powiat values
 * Uses Strapi REST API (requires Strapi to be running)
 * 
 * Default values:
 * - city: "Sandomierz"
 * - powiat/district: "Sandomierski" (via location_district relation)
 * 
 * Usage (from Strapi root):
 *   # Make sure Strapi is running first
 *   node scripts/update-customers-default-city-api.js
 * 
 * Or with API URL:
 *   API_URL=http://localhost:1337/api node scripts/update-customers-default-city-api.js
 */

'use strict';

const http = require('http');

const API_URL = process.env.API_URL || 'http://localhost:1337/api';
const JWT_TOKEN = process.env.JWT_TOKEN || ''; // Optional: Admin JWT token

const DEFAULT_CITY = 'Sandomierz';
const DEFAULT_POWIAT_NAME = 'Sandomierski';

// Helper function to make HTTP requests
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

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${parsed.error?.message || body}`));
          }
        } catch (e) {
          resolve({ raw: body, statusCode: res.statusCode });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify({ data }));
    }
    req.end();
  });
}

async function updateCustomersDefaultCity() {
  try {
    console.log('🔄 Starting customer update with default city/powiat values...');
    console.log(`API URL: ${API_URL}\n`);

    // Step 1: Find location_district "Sandomierski" from TERYT dictionary
    let districtId = null;
    try {
      const districtsResponse = await makeRequest('GET', '/location-districts?filters[name][$containsi]=Sandomierski&pagination[limit]=1');
      if (districtsResponse.data && districtsResponse.data.length > 0) {
        districtId = districtsResponse.data[0].id;
        console.log(`✅ Found location_district from TERYT: ${DEFAULT_POWIAT_NAME} (ID: ${districtId})`);
      } else {
        console.log(`⚠️  Location district "${DEFAULT_POWIAT_NAME}" not found in TERYT dictionary`);
      }
    } catch (error) {
      console.log(`⚠️  Could not query location_district: ${error.message}`);
    }

    // Step 2: Find location_city "Sandomierz" from TERYT dictionary
    let cityId = null;
    try {
      const citiesResponse = await makeRequest('GET', `/location-cities?filters[name][$containsi]=${DEFAULT_CITY}&pagination[limit]=1`);
      if (citiesResponse.data && citiesResponse.data.length > 0) {
        cityId = citiesResponse.data[0].id;
        console.log(`✅ Found location_city from TERYT: ${DEFAULT_CITY} (ID: ${cityId})`);
      } else {
        console.log(`⚠️  Location city "${DEFAULT_CITY}" not found in TERYT dictionary`);
      }
    } catch (error) {
      console.log(`⚠️  Could not query location_city: ${error.message}`);
    }

    // Step 3: Get all customers (with pagination)
    console.log('\n📊 Fetching customers...');
    let allCustomers = [];
    let page = 1;
    const pageSize = 100;

    while (true) {
      try {
        const response = await makeRequest('GET', `/customers?pagination[page]=${page}&pagination[pageSize]=${pageSize}`);
        if (response.data && response.data.length > 0) {
          allCustomers = allCustomers.concat(response.data);
          console.log(`   Fetched page ${page}: ${response.data.length} customers (total: ${allCustomers.length})`);
          
          if (response.data.length < pageSize) {
            break; // Last page
          }
          page++;
        } else {
          break; // No more customers
        }
      } catch (error) {
        console.error(`❌ Error fetching customers page ${page}:`, error.message);
        break;
      }
    }

    console.log(`\n📊 Found ${allCustomers.length} customers to process\n`);

    // Step 4: Update each customer
    let updated = 0;
    let skipped = 0;

    for (const customer of allCustomers) {
      try {
        const customerId = customer.documentId || customer.id;
        
        // Try full update first (city + relations)
        let updateData = {
          city: DEFAULT_CITY, // String field
        };

        // Add location_district relation if found in TERYT dictionary
        if (districtId) {
          updateData.location_district = districtId;
        }

        // Add location_city relation if found in TERYT dictionary
        if (cityId) {
          updateData.location_city = cityId;
        }

        try {
          // Try full update with relations
          await makeRequest('PUT', `/customers/${customerId}`, updateData);
          updated++;
        } catch (fullError) {
          // If full update fails, try city only (might be validation issues with relations)
          try {
            await makeRequest('PUT', `/customers/${customerId}`, { city: DEFAULT_CITY });
            updated++;
          } catch (cityError) {
            // Both failed - skip this customer
            if (skipped < 5) {
              const errorMsg = fullError.message || String(fullError);
              console.error(`❌ Error updating customer ${customerId}: ${errorMsg.substring(0, 150)}`);
            }
            skipped++;
            continue;
          }
        }

        if (updated % 100 === 0) {
          console.log(`✅ Updated ${updated} customers...`);
        }
      } catch (error) {
        // Log first few errors for debugging
        if (skipped < 5) {
          const errorMsg = error.message || String(error);
          console.error(`❌ Error updating customer ${customer.documentId || customer.id}: ${errorMsg.substring(0, 150)}`);
        }
        skipped++;
      }
    }

    console.log('');
    console.log('✅ Update complete!');
    console.log(`   Updated: ${updated} customers`);
    console.log(`   Skipped: ${skipped} customers`);
    console.log(`   Default city: ${DEFAULT_CITY}${cityId ? ` (TERYT ID: ${cityId})` : ' (string field only)'}`);
    console.log(`   Default powiat: ${DEFAULT_POWIAT_NAME}${districtId ? ` (TERYT ID: ${districtId})` : ' (not set - not found in TERYT)'}`);
    console.log('');
    console.log('📋 All customers updated with TERYT dictionary values:');
    console.log(`   - city field: "${DEFAULT_CITY}"`);
    if (cityId) console.log(`   - location_city relation: ${cityId}`);
    if (districtId) console.log(`   - location_district relation: ${districtId}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the script
updateCustomersDefaultCity();

