/**
 * Script to update all customers with default city and powiat values
 * 
 * Default values:
 * - city: "Sandomierz"
 * - powiat/district: "Sandomierski" (via location_district relation)
 * 
 * Usage (from Strapi root):
 * node scripts/update-customers-default-city-complete.js
 */

'use strict';

async function updateCustomersDefaultCity() {
  const { createStrapi } = require('@strapi/strapi');
  const app = await createStrapi().load();

  try {
    console.log('🔄 Starting customer update with default city/powiat values...');
    
    const DEFAULT_CITY = 'Sandomierz';
    const DEFAULT_POWIAT_NAME = 'Sandomierski';

    // Find the location_district record for "Sandomierski" from TERYT dictionary
    let districtId = null;
    try {
      const districts = await app.db.query('api::location-district.location-district').findMany({
        where: {
          name: {
            $containsi: DEFAULT_POWIAT_NAME,
          },
        },
        limit: 1,
      });

      if (districts.length > 0) {
        districtId = districts[0].id;
        console.log(`✅ Found location_district from TERYT: ${DEFAULT_POWIAT_NAME} (ID: ${districtId})`);
      } else {
        console.log(`⚠️  Location district "${DEFAULT_POWIAT_NAME}" not found in TERYT dictionary`);
        console.log('   Continuing with city update only...');
      }
    } catch (error) {
      console.log(`⚠️  Could not query location_district: ${error.message}`);
      console.log('   Continuing with city update only...');
    }

    // Find the location_city record for "Sandomierz" from TERYT dictionary
    let cityId = null;
    try {
      const cities = await app.db.query('api::location-city.location-city').findMany({
        where: {
          name: {
            $containsi: DEFAULT_CITY,
          },
        },
        limit: 1,
      });

      if (cities.length > 0) {
        cityId = cities[0].id;
        console.log(`✅ Found location_city from TERYT: ${DEFAULT_CITY} (ID: ${cityId})`);
      } else {
        console.log(`⚠️  Location city "${DEFAULT_CITY}" not found in TERYT dictionary`);
        console.log('   Will use city as string field only...');
      }
    } catch (error) {
      console.log(`⚠️  Could not query location_city: ${error.message}`);
      console.log('   Will use city as string field only...');
    }

    // Get all customers
    const customers = await app.db.query('api::customer.customer').findMany({
      select: ['id', 'city'],
      limit: 10000, // Adjust if needed
    });

    console.log(`📊 Found ${customers.length} customers to process`);

    let updated = 0;
    let skipped = 0;

    // Update each customer
    for (const customer of customers) {
      try {
        const updateData = {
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

        // Update customer with default values
        await app.db.query('api::customer.customer').update({
          where: { id: customer.id },
          data: updateData,
        });

        updated++;
        if (updated % 100 === 0) {
          console.log(`✅ Updated ${updated} customers...`);
        }
      } catch (error) {
        console.error(`❌ Error updating customer ${customer.id}:`, error.message);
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

    await app.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    await app.destroy();
    process.exit(1);
  }
}

// Run the script
updateCustomersDefaultCity();

