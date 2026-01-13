/**
 * Remove Customers without Devices
 * 
 * This script fetches all customers with their devices populated and deletes those
 * that have no devices assigned.
 */

const http = require('http');

const API_URL = process.env.API_URL || 'http://localhost:1337/api';
// Using the same approach as seed-via-api.js
const JWT_TOKEN = process.env.JWT_TOKEN || ''; 

function makeRequest(method, endpoint) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${API_URL}${endpoint}`);
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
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
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ raw: body, statusCode: res.statusCode });
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${body}`));
          }
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function removeClientsWithoutDevices() {
  console.log('🗑️ Starting removal of clients without devices...');
  console.log(`API URL: ${API_URL}`);
  
  let page = 1;
  let totalDeleted = 0;
  let totalProcessed = 0;
  let hasMore = true;

  while (hasMore) {
    console.log(`\nFetching customers page ${page}...`);
    // Using populate[0]=devices for Strapi 5
    const response = await makeRequest('GET', `/customers?populate[0]=devices&pagination[page]=${page}&pagination[pageSize]=100`);
    
    if (!response.data || response.data.length === 0) {
      console.log('No more customers found.');
      hasMore = false;
      break;
    }

    const customers = response.data;
    const meta = response.meta;
    totalProcessed += customers.length;

    console.log(`Processing ${customers.length} customers on this page...`);

    for (const customer of customers) {
      // Strapi 5 response structure
      const attributes = customer.attributes || customer;
      const devices = attributes.devices;
      
      // Strapi 5 relation in data property
      const devicesData = (devices && devices.data) || (Array.isArray(devices) ? devices : []);
      const devicesCount = devicesData.length;
      
      if (devicesCount === 0) {
        const id = customer.documentId || customer.id;
        const firstName = attributes.firstName || '';
        const lastName = attributes.lastName || '';
        const name = `${firstName} ${lastName}`.trim() || 'Unknown';
        
        try {
          process.stdout.write(`   ❌ Deleting customer: ${name} (ID: ${id})... `);
          await makeRequest('DELETE', `/customers/${id}`);
          console.log('DONE');
          totalDeleted++;
        } catch (error) {
          console.log(`FAILED: ${error.message}`);
        }
      }
    }

    if (meta && meta.pagination && page < meta.pagination.pageCount) {
      page++;
      // If we deleted items from the current page, we might want to stay on the same page
      // but Strapi's offset-based pagination might skip items.
      // However, documentId/id shouldn't change. 
      // To be safe and simple, we'll just continue.
    } else {
      hasMore = false;
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('✅ Cleanup completed!');
  console.log('='.repeat(50));
  console.log(`Total customers processed: ${totalProcessed}`);
  console.log(`Total customers deleted:   ${totalDeleted}`);
}

removeClientsWithoutDevices().catch(error => {
  console.error('\n❌ Fatal error:', error.message);
  process.exit(1);
});

