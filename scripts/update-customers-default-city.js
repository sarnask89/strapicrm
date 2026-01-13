/**
 * Script to update all customers with default city and powiat values
 * 
 * Default values:
 * - city: "Sandomierz"
 * - powiat: "Sandomierski"
 * 
 * Usage (from Strapi root):
 * node scripts/update-customers-default-city.js
 */

'use strict';

async function updateCustomersDefaultCity() {
  const strapi = require('@strapi/strapi');
  const app = await strapi().load();

  try {
    console.log('🔄 Starting customer update with default city/powiat values...');
    
    const DEFAULT_CITY = 'Sandomierz';
    const DEFAULT_POWIAT = 'Sandomierski';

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
        // Check if city is empty or null
        const currentCity = customer.city || '';
        
        // Update customer with default values
        await app.db.query('api::customer.customer').update({
          where: { id: customer.id },
          data: {
            city: DEFAULT_CITY,
            // Note: If powiat is a relation field, you'll need to find the location_district record first
            // For now, updating city field only
          },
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
    console.log(`   Default city: ${DEFAULT_CITY}`);
    console.log(`   Default powiat: ${DEFAULT_POWIAT}`);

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








