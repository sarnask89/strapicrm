/**
 * Seed Example Data via API
 * 
 * This script populates content types with example data using REST API calls.
 * 
 * Prerequisites:
 * - Strapi must be running
 * - Permissions must be configured for Public or Authenticated role
 * - Or use admin JWT token for authentication
 * 
 * Usage:
 *   node scripts/seed-via-api.js
 * 
 * Or with API URL:
 *   API_URL=http://localhost:1337/api node scripts/seed-via-api.js
 */

const https = require('https');
const http = require('http');

const API_URL = process.env.API_URL || 'http://localhost:1337/api';
const JWT_TOKEN = process.env.JWT_TOKEN || ''; // Optional: Admin JWT token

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

    const client = url.protocol === 'https:' ? https : http;
    const req = client.request(options, (res) => {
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

// Helper to format dates
function formatDate(daysAgo = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

function formatDateTime(minutesAgo = 0) {
  const date = new Date();
  date.setMinutes(date.getMinutes() - minutesAgo);
  return date.toISOString();
}

async function seedData() {
  console.log('🌱 Starting data seeding via API...\n');
  console.log(`API URL: ${API_URL}\n`);

  const createdIds = {
    customers: [],
    mikrotikDevices: [],
    subscriptions: [],
    devices: [],
    invoices: [],
    tickets: [],
    commands: [],
  };

  try {
    // ============================================
    // 1. CREATE CUSTOMERS
    // ============================================
    console.log('📋 Creating customers...');
    const customers = [
      {
        customerId: 'CUST001',
        firstName: 'Jan',
        lastName: 'Kowalski',
        email: 'jan.kowalski@example.com',
        phone: '+48123456789',
        address: 'ul. Warszawska 15',
        city: 'Warszawa',
        postalCode: '00-001',
        terc: '1465011',
        simc: '0918123',
        accountStatus: 'active',
        registrationDate: formatDate(365),
      },
      {
        customerId: 'CUST002',
        firstName: 'Anna',
        lastName: 'Nowak',
        email: 'anna.nowak@example.com',
        phone: '+48987654321',
        address: 'ul. Krakowska 42',
        city: 'Kraków',
        postalCode: '30-001',
        terc: '1261011',
        simc: '0950123',
        accountStatus: 'active',
        registrationDate: formatDate(180),
      },
      {
        customerId: 'CUST003',
        firstName: 'Piotr',
        lastName: 'Wiśniewski',
        email: 'piotr.wisniewski@example.com',
        phone: '+48555666777',
        address: 'ul. Gdańska 7',
        city: 'Gdańsk',
        postalCode: '80-001',
        terc: '2261011',
        simc: '0980123',
        accountStatus: 'pending',
        registrationDate: formatDate(30),
      },
      {
        customerId: 'CUST004',
        firstName: 'Maria',
        lastName: 'Dąbrowska',
        email: 'maria.dabrowska@example.com',
        phone: '+48777888999',
        address: 'ul. Poznańska 33',
        city: 'Poznań',
        postalCode: '60-001',
        terc: '3064011',
        simc: '0970123',
        accountStatus: 'active',
        registrationDate: formatDate(120),
      },
      {
        customerId: 'CUST005',
        firstName: 'Tomasz',
        lastName: 'Lewandowski',
        email: 'tomasz.lewandowski@example.com',
        phone: '+48111222333',
        address: 'ul. Wrocławska 88',
        city: 'Wrocław',
        postalCode: '50-001',
        terc: '0264011',
        simc: '0987123',
        accountStatus: 'suspended',
        registrationDate: formatDate(240),
      },
    ];

    for (const customerData of customers) {
      try {
        const response = await makeRequest('POST', '/customers', customerData);
        createdIds.customers.push(response.data.id);
        console.log(`   ✅ Created customer: ${customerData.firstName} ${customerData.lastName} (ID: ${response.data.id})`);
      } catch (error) {
        console.log(`   ⚠️  Error creating customer ${customerData.customerId}: ${error.message}`);
      }
    }

    // ============================================
    // 2. CREATE MIKROTIK DEVICES
    // ============================================
    console.log('\n📡 Creating MikroTik devices...');
    const mikrotikDevices = [
      {
        deviceName: 'Router-GW-01',
        ipAddress: '192.168.1.1',
        username: 'admin',
        password: 'admin123',
        apiPort: 8728,
        httpsPort: 443,
        deviceType: 'Router',
        model: 'CCR1009-7G-1C-1S+',
        firmwareVersion: '7.12',
        location: 'Data Center Warszawa',
        latitude: 52.2297,
        longitude: 21.0122,
        snmpCommunity: 'public',
        snmpPort: 161,
        snmpVersion: 'v2c',
      },
      {
        deviceName: 'Switch-Core-01',
        ipAddress: '192.168.1.2',
        username: 'admin',
        password: 'admin123',
        apiPort: 8728,
        httpsPort: 443,
        deviceType: 'Switch',
        model: 'CRS326-24G-2S+',
        firmwareVersion: '7.12',
        location: 'Data Center Warszawa',
        latitude: 52.2297,
        longitude: 21.0122,
        snmpCommunity: 'public',
        snmpPort: 161,
        snmpVersion: 'v2c',
      },
    ];

    for (const deviceData of mikrotikDevices) {
      try {
        const response = await makeRequest('POST', '/mikrotik-devices', deviceData);
        createdIds.mikrotikDevices.push(response.data.id);
        console.log(`   ✅ Created MikroTik device: ${deviceData.deviceName} (ID: ${response.data.id})`);
      } catch (error) {
        console.log(`   ⚠️  Error creating MikroTik device ${deviceData.deviceName}: ${error.message}`);
      }
    }

    // ============================================
    // 3. CREATE SUBSCRIPTIONS
    // ============================================
    console.log('\n💳 Creating subscriptions...');
    const subscriptions = [
      {
        planName: 'Internet 100/10',
        bandwidthDown: 100,
        bandwidthUp: 10,
        price: 49.99,
        currency: 'PLN',
        billingCycle: 'monthly',
        startDate: formatDate(365),
        renewalDate: formatDate(-30),
        customer: createdIds.customers[0],
      },
      {
        planName: 'Internet 200/20',
        bandwidthDown: 200,
        bandwidthUp: 20,
        price: 79.99,
        currency: 'PLN',
        billingCycle: 'monthly',
        startDate: formatDate(180),
        renewalDate: formatDate(-15),
        customer: createdIds.customers[1],
      },
      {
        planName: 'Internet 500/50',
        bandwidthDown: 500,
        bandwidthUp: 50,
        price: 129.99,
        currency: 'PLN',
        billingCycle: 'monthly',
        startDate: formatDate(120),
        renewalDate: formatDate(-5),
        customer: createdIds.customers[3],
      },
      {
        planName: 'Internet 1000/100',
        bandwidthDown: 1000,
        bandwidthUp: 100,
        price: 199.99,
        currency: 'PLN',
        billingCycle: 'monthly',
        startDate: formatDate(240),
        renewalDate: formatDate(-60),
        customer: createdIds.customers[4],
      },
    ];

    for (const subData of subscriptions) {
      try {
        const response = await makeRequest('POST', '/subscriptions', subData);
        createdIds.subscriptions.push(response.data.id);
        console.log(`   ✅ Created subscription: ${subData.planName} (ID: ${response.data.id})`);
      } catch (error) {
        console.log(`   ⚠️  Error creating subscription: ${error.message}`);
      }
    }

    // ============================================
    // 4. CREATE DEVICES
    // ============================================
    console.log('\n📱 Creating devices...');
    const devices = [
      {
        deviceId: 'DEV001',
        hostname: 'customer-001-router',
        deviceType: 'Router',
        macAddress: '00:11:22:33:44:55',
        ipAddress: '192.168.10.1',
        location: 'Customer premises - Warszawa',
        installationDate: formatDate(365),
        lastSeen: formatDateTime(5),
        status: 'online',
        customer: createdIds.customers[0],
        subscription: createdIds.subscriptions[0],
        mikrotikDevice: createdIds.mikrotikDevices[0],
      },
      {
        deviceId: 'DEV002',
        hostname: 'customer-002-gpon',
        deviceType: 'GPON',
        macAddress: '00:11:22:33:44:56',
        ipAddress: '192.168.20.1',
        location: 'Customer premises - Kraków',
        installationDate: formatDate(180),
        lastSeen: formatDateTime(10),
        status: 'online',
        customer: createdIds.customers[1],
        subscription: createdIds.subscriptions[1],
      },
      {
        deviceId: 'DEV003',
        hostname: 'customer-004-pc',
        deviceType: 'PC',
        macAddress: 'AA:BB:CC:DD:EE:01',
        ipAddress: '192.168.30.100',
        location: 'Customer premises - Poznań',
        installationDate: formatDate(120),
        lastSeen: formatDateTime(120),
        status: 'offline',
        customer: createdIds.customers[3],
        subscription: createdIds.subscriptions[2],
      },
      {
        deviceId: 'DEV004',
        hostname: 'customer-005-switch',
        deviceType: 'Switch',
        macAddress: 'AA:BB:CC:DD:EE:02',
        ipAddress: '192.168.40.1',
        location: 'Customer premises - Wrocław',
        installationDate: formatDate(240),
        lastSeen: formatDateTime(1440),
        status: 'maintenance',
        customer: createdIds.customers[4],
        subscription: createdIds.subscriptions[3],
      },
    ];

    for (const deviceData of devices) {
      try {
        const response = await makeRequest('POST', '/devices', deviceData);
        createdIds.devices.push(response.data.id);
        console.log(`   ✅ Created device: ${deviceData.hostname} (ID: ${response.data.id})`);
      } catch (error) {
        console.log(`   ⚠️  Error creating device ${deviceData.deviceId}: ${error.message}`);
      }
    }

    // ============================================
    // 5. CREATE INVOICES
    // ============================================
    console.log('\n🧾 Creating invoices...');
    const invoices = [
      {
        invoiceNumber: 'INV-2025-001',
        amount: 49.99,
        currency: 'PLN',
        issueDate: formatDate(30),
        dueDate: formatDate(-15),
        paidDate: formatDate(-10),
        items: [
          { description: 'Internet 100/10 - Monthly subscription', quantity: 1, price: 49.99 },
        ],
        notes: 'Payment received via bank transfer',
        customer: createdIds.customers[0],
        subscription: createdIds.subscriptions[0],
      },
      {
        invoiceNumber: 'INV-2025-002',
        amount: 79.99,
        currency: 'PLN',
        issueDate: formatDate(30),
        dueDate: formatDate(-15),
        items: [
          { description: 'Internet 200/20 - Monthly subscription', quantity: 1, price: 79.99 },
        ],
        customer: createdIds.customers[1],
        subscription: createdIds.subscriptions[1],
      },
      {
        invoiceNumber: 'INV-2025-003',
        amount: 129.99,
        currency: 'PLN',
        issueDate: formatDate(25),
        dueDate: formatDate(-10),
        items: [
          { description: 'Internet 500/50 - Monthly subscription', quantity: 1, price: 129.99 },
        ],
        customer: createdIds.customers[3],
        subscription: createdIds.subscriptions[2],
      },
      {
        invoiceNumber: 'INV-2025-004',
        amount: 199.99,
        currency: 'PLN',
        issueDate: formatDate(60),
        dueDate: formatDate(30),
        items: [
          { description: 'Internet 1000/100 - Monthly subscription', quantity: 2, price: 199.99 },
        ],
        notes: 'Overdue invoice',
        customer: createdIds.customers[4],
        subscription: createdIds.subscriptions[3],
      },
    ];

    for (const invoiceData of invoices) {
      try {
        const response = await makeRequest('POST', '/invoices', invoiceData);
        createdIds.invoices.push(response.data.id);
        console.log(`   ✅ Created invoice: ${invoiceData.invoiceNumber} (ID: ${response.data.id})`);
      } catch (error) {
        console.log(`   ⚠️  Error creating invoice ${invoiceData.invoiceNumber}: ${error.message}`);
      }
    }

    // ============================================
    // 6. CREATE SUPPORT TICKETS
    // ============================================
    console.log('\n🎫 Creating support tickets...');
    const supportTickets = [
      {
        ticketNumber: 'TICKET-001',
        subject: 'Internet connection problems',
        description: 'Experiencing slow internet speeds and frequent disconnections. Need assistance.',
        priority: 'high',
        customer: createdIds.customers[0],
      },
      {
        ticketNumber: 'TICKET-002',
        subject: 'Router configuration help',
        description: 'Need help configuring port forwarding on my router.',
        priority: 'medium',
        customer: createdIds.customers[1],
      },
      {
        ticketNumber: 'TICKET-003',
        subject: 'Billing inquiry',
        description: 'Question about my last invoice. Need clarification on charges.',
        priority: 'low',
        customer: createdIds.customers[3],
      },
      {
        ticketNumber: 'TICKET-004',
        subject: 'Service activation request',
        description: 'Requesting activation of new subscription plan.',
        priority: 'medium',
        customer: createdIds.customers[2] || createdIds.customers[0],
      },
    ];

    for (const ticketData of supportTickets) {
      try {
        const response = await makeRequest('POST', '/support-tickets', ticketData);
        createdIds.tickets.push(response.data.id);
        console.log(`   ✅ Created support ticket: ${ticketData.ticketNumber} (ID: ${response.data.id})`);
      } catch (error) {
        console.log(`   ⚠️  Error creating ticket ${ticketData.ticketNumber}: ${error.message}`);
      }
    }

    // ============================================
    // 7. CREATE REMOTE COMMANDS
    // ============================================
    console.log('\n⚙️  Creating remote commands...');
    const remoteCommands = [
      {
        commandName: 'Check DHCP Leases',
        commandType: 'api',
        description: 'List all DHCP leases on MikroTik device',
        parameters: {
          path: '/ip/dhcp-server/lease/print',
          params: [],
        },
        executionStatus: 'pending',
        device: createdIds.mikrotikDevices[0],
      },
      {
        commandName: 'Ping Test',
        commandType: 'api',
        description: 'Ping 8.8.8.8 from router',
        parameters: {
          path: '/ping',
          params: ['=address=8.8.8.8', '=count=5'],
        },
        executionStatus: 'pending',
        device: createdIds.mikrotikDevices[0],
      },
    ];

    for (const commandData of remoteCommands) {
      try {
        const response = await makeRequest('POST', '/remote-commands', commandData);
        createdIds.commands.push(response.data.id);
        console.log(`   ✅ Created remote command: ${commandData.commandName} (ID: ${response.data.id})`);
      } catch (error) {
        console.log(`   ⚠️  Error creating remote command: ${error.message}`);
      }
    }

    // ============================================
    // SUMMARY
    // ============================================
    console.log('\n' + '='.repeat(50));
    console.log('✅ Data seeding completed!');
    console.log('='.repeat(50));
    console.log('\nSummary:');
    console.log(`   📋 Customers: ${createdIds.customers.length}`);
    console.log(`   📡 MikroTik Devices: ${createdIds.mikrotikDevices.length}`);
    console.log(`   💳 Subscriptions: ${createdIds.subscriptions.length}`);
    console.log(`   📱 Devices: ${createdIds.devices.length}`);
    console.log(`   🧾 Invoices: ${createdIds.invoices.length}`);
    console.log(`   🎫 Support Tickets: ${createdIds.tickets.length}`);
    console.log(`   ⚙️  Remote Commands: ${createdIds.commands.length}`);
    console.log('\n✨ All example data has been created!');
    console.log('\nYou can now:');
    console.log(`   - View data in Admin Panel: ${API_URL.replace('/api', '/admin')}`);
    console.log(`   - Test API endpoints: curl ${API_URL}/customers`);
    console.log('   - Use frontend application to view the data');
    console.log('');

  } catch (error) {
    console.error('\n❌ Error during seeding:', error.message);
    throw error;
  }
}

// Run if executed directly
if (require.main === module) {
  seedData()
    .then(() => {
      console.log('✅ Seeding script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding script failed:', error);
      process.exit(1);
    });
}

module.exports = seedData;





