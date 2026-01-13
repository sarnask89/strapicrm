'use strict';

/**
 * Seed Example Data Script
 * 
 * This script populates all content types with example data for testing and development.
 * 
 * Usage:
 *   node scripts/seed-example-data.js
 * 
 * Or run from Strapi console:
 *   npm run strapi console
 *   > require('./scripts/seed-example-data.js')
 */

const strapi = require('@strapi/strapi');

async function seedData() {
  const app = await strapi({ distDir: './dist' }).load();
  
  console.log('🌱 Starting data seeding...\n');

  try {
    // Helper function to format dates
    const formatDate = (daysAgo = 0) => {
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      return date.toISOString().split('T')[0];
    };

    const formatDateTime = (minutesAgo = 0) => {
      const date = new Date();
      date.setMinutes(date.getMinutes() - minutesAgo);
      return date.toISOString();
    };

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

    const createdCustomers = [];
    for (const customerData of customers) {
      try {
        const existing = await app.entityService.findMany('api::customer.customer', {
          filters: { customerId: customerData.customerId },
        });
        if (existing.length > 0) {
          console.log(`   ⚠️  Customer ${customerData.customerId} already exists, skipping...`);
          createdCustomers.push(existing[0]);
          continue;
        }
        const customer = await app.entityService.create('api::customer.customer', {
          data: customerData,
        });
        createdCustomers.push(customer);
        console.log(`   ✅ Created customer: ${customerData.firstName} ${customerData.lastName} (${customerData.customerId})`);
      } catch (error) {
        console.log(`   ❌ Error creating customer ${customerData.customerId}: ${error.message}`);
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
        password: 'admin123', // In production, use secure passwords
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

    const createdMikrotikDevices = [];
    for (const deviceData of mikrotikDevices) {
      try {
        const existing = await app.entityService.findMany('api::mikrotik-device.mikrotik-device', {
          filters: { deviceName: deviceData.deviceName },
        });
        if (existing.length > 0) {
          console.log(`   ⚠️  MikroTik device ${deviceData.deviceName} already exists, skipping...`);
          createdMikrotikDevices.push(existing[0]);
          continue;
        }
        const device = await app.entityService.create('api::mikrotik-device.mikrotik-device', {
          data: deviceData,
        });
        createdMikrotikDevices.push(device);
        console.log(`   ✅ Created MikroTik device: ${deviceData.deviceName}`);
      } catch (error) {
        console.log(`   ❌ Error creating MikroTik device ${deviceData.deviceName}: ${error.message}`);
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
        customer: createdCustomers[0].id,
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
        customer: createdCustomers[1].id,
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
        customer: createdCustomers[3].id,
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
        customer: createdCustomers[4].id,
      },
    ];

    const createdSubscriptions = [];
    for (const subData of subscriptions) {
      try {
        const subscription = await app.entityService.create('api::subscription.subscription', {
          data: subData,
        });
        createdSubscriptions.push(subscription);
        console.log(`   ✅ Created subscription: ${subData.planName} for customer ${subData.customer}`);
      } catch (error) {
        console.log(`   ❌ Error creating subscription: ${error.message}`);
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
        customer: createdCustomers[0].id,
        subscription: createdSubscriptions[0].id,
        mikrotikDevice: createdMikrotikDevices[0].id,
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
        customer: createdCustomers[1].id,
        subscription: createdSubscriptions[1].id,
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
        customer: createdCustomers[3].id,
        subscription: createdSubscriptions[2].id,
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
        customer: createdCustomers[4].id,
        subscription: createdSubscriptions[3].id,
      },
    ];

    const createdDevices = [];
    for (const deviceData of devices) {
      try {
        const existing = await app.entityService.findMany('api::device.device', {
          filters: { deviceId: deviceData.deviceId },
        });
        if (existing.length > 0) {
          console.log(`   ⚠️  Device ${deviceData.deviceId} already exists, skipping...`);
          createdDevices.push(existing[0]);
          continue;
        }
        const device = await app.entityService.create('api::device.device', {
          data: deviceData,
        });
        createdDevices.push(device);
        console.log(`   ✅ Created device: ${deviceData.hostname} (${deviceData.deviceId})`);
      } catch (error) {
        console.log(`   ❌ Error creating device ${deviceData.deviceId}: ${error.message}`);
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
        customer: createdCustomers[0].id,
        subscription: createdSubscriptions[0].id,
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
        customer: createdCustomers[1].id,
        subscription: createdSubscriptions[1].id,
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
        customer: createdCustomers[3].id,
        subscription: createdSubscriptions[2].id,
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
        customer: createdCustomers[4].id,
        subscription: createdSubscriptions[3].id,
      },
    ];

    const createdInvoices = [];
    for (const invoiceData of invoices) {
      try {
        const existing = await app.entityService.findMany('api::invoice.invoice', {
          filters: { invoiceNumber: invoiceData.invoiceNumber },
        });
        if (existing.length > 0) {
          console.log(`   ⚠️  Invoice ${invoiceData.invoiceNumber} already exists, skipping...`);
          createdInvoices.push(existing[0]);
          continue;
        }
        const invoice = await app.entityService.create('api::invoice.invoice', {
          data: invoiceData,
        });
        createdInvoices.push(invoice);
        console.log(`   ✅ Created invoice: ${invoiceData.invoiceNumber} (${invoiceData.amount} ${invoiceData.currency})`);
      } catch (error) {
        console.log(`   ❌ Error creating invoice ${invoiceData.invoiceNumber}: ${error.message}`);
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
        customer: createdCustomers[0].id,
      },
      {
        ticketNumber: 'TICKET-002',
        subject: 'Router configuration help',
        description: 'Need help configuring port forwarding on my router.',
        priority: 'medium',
        customer: createdCustomers[1].id,
      },
      {
        ticketNumber: 'TICKET-003',
        subject: 'Billing inquiry',
        description: 'Question about my last invoice. Need clarification on charges.',
        priority: 'low',
        customer: createdCustomers[3].id,
      },
      {
        ticketNumber: 'TICKET-004',
        subject: 'Service activation request',
        description: 'Requesting activation of new subscription plan.',
        priority: 'medium',
        customer: createdCustomers[2].id,
      },
    ];

    const createdTickets = [];
    for (const ticketData of supportTickets) {
      try {
        const existing = await app.entityService.findMany('api::support-ticket.support-ticket', {
          filters: { ticketNumber: ticketData.ticketNumber },
        });
        if (existing.length > 0) {
          console.log(`   ⚠️  Ticket ${ticketData.ticketNumber} already exists, skipping...`);
          createdTickets.push(existing[0]);
          continue;
        }
        const ticket = await app.entityService.create('api::support-ticket.support-ticket', {
          data: ticketData,
        });
        createdTickets.push(ticket);
        console.log(`   ✅ Created support ticket: ${ticketData.ticketNumber} - ${ticketData.subject}`);
      } catch (error) {
        console.log(`   ❌ Error creating ticket ${ticketData.ticketNumber}: ${error.message}`);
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
        device: createdMikrotikDevices[0].id,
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
        device: createdMikrotikDevices[0].id,
      },
    ];

    const createdCommands = [];
    for (const commandData of remoteCommands) {
      try {
        const command = await app.entityService.create('api::remote-command.remote-command', {
          data: commandData,
        });
        createdCommands.push(command);
        console.log(`   ✅ Created remote command: ${commandData.commandName}`);
      } catch (error) {
        console.log(`   ❌ Error creating remote command: ${error.message}`);
      }
    }

    // ============================================
    // SUMMARY
    // ============================================
    console.log('\n' + '='.repeat(50));
    console.log('✅ Data seeding completed!');
    console.log('='.repeat(50));
    console.log('\nSummary:');
    console.log(`   📋 Customers: ${createdCustomers.length}`);
    console.log(`   📡 MikroTik Devices: ${createdMikrotikDevices.length}`);
    console.log(`   💳 Subscriptions: ${createdSubscriptions.length}`);
    console.log(`   📱 Devices: ${createdDevices.length}`);
    console.log(`   🧾 Invoices: ${createdInvoices.length}`);
    console.log(`   🎫 Support Tickets: ${createdTickets.length}`);
    console.log(`   ⚙️  Remote Commands: ${createdCommands.length}`);
    console.log('\n✨ All example data has been created!');
    console.log('\nYou can now:');
    console.log('   - View data in Admin Panel: http://localhost:1337/admin');
    console.log('   - Test API endpoints: curl http://localhost:1337/api/customers');
    console.log('   - Use frontend application to view the data');
    console.log('');

  } catch (error) {
    console.error('\n❌ Error during seeding:', error);
    throw error;
  } finally {
    await app.destroy();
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

