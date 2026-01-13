// Comprehensive Frontend Function Testing Script
// Run this in browser console after loading the page

const TEST_RESULTS = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: []
};

function test(name, fn) {
    TEST_RESULTS.total++;
    try {
        const result = fn();
        if (result === true || (result && result.then)) {
            TEST_RESULTS.passed++;
            console.log(`✅ PASS: ${name}`);
            return true;
        } else {
            TEST_RESULTS.failed++;
            TEST_RESULTS.errors.push(`${name}: Test returned false`);
            console.error(`❌ FAIL: ${name}`);
            return false;
        }
    } catch (error) {
        TEST_RESULTS.failed++;
        TEST_RESULTS.errors.push(`${name}: ${error.message}`);
        console.error(`❌ ERROR: ${name} - ${error.message}`);
        return false;
    }
}

async function testAsync(name, fn) {
    TEST_RESULTS.total++;
    try {
        const result = await fn();
        if (result === true || result === undefined) {
            TEST_RESULTS.passed++;
            console.log(`✅ PASS: ${name}`);
            return true;
        } else {
            TEST_RESULTS.failed++;
            TEST_RESULTS.errors.push(`${name}: Test returned false`);
            console.error(`❌ FAIL: ${name}`);
            return false;
        }
    } catch (error) {
        TEST_RESULTS.failed++;
        TEST_RESULTS.errors.push(`${name}: ${error.message}`);
        console.error(`❌ ERROR: ${name} - ${error.message}`);
        return false;
    }
}

// ========== TEST SUITE ==========

async function runAllTests() {
    console.log('🧪 Starting Comprehensive Frontend Tests...\n');
    TEST_RESULTS.total = 0;
    TEST_RESULTS.passed = 0;
    TEST_RESULTS.failed = 0;
    TEST_RESULTS.errors = [];

    // Test 1: Function Existence
    console.log('📋 Testing Function Existence...');
    testFunctionExistence();

    // Test 2: Utility Functions
    console.log('\n🔧 Testing Utility Functions...');
    testUtilityFunctions();

    // Test 3: UI Functions
    console.log('\n🎨 Testing UI Functions...');
    testUIFunctions();

    // Test 4: Form Functions
    console.log('\n📝 Testing Form Functions...');
    await testFormFunctions();

    // Test 5: API Functions Structure
    console.log('\n🌐 Testing API Functions Structure...');
    testAPIFunctions();

    // Test 6: Navigation
    console.log('\n🧭 Testing Navigation...');
    testNavigation();

    // Test 7: Filter Functions
    console.log('\n🔍 Testing Filter Functions...');
    testFilterFunctions();

    // Display Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total Tests: ${TEST_RESULTS.total}`);
    console.log(`✅ Passed: ${TEST_RESULTS.passed}`);
    console.log(`❌ Failed: ${TEST_RESULTS.failed}`);
    console.log(`Success Rate: ${((TEST_RESULTS.passed / TEST_RESULTS.total) * 100).toFixed(1)}%`);
    
    if (TEST_RESULTS.errors.length > 0) {
        console.log('\n❌ ERRORS:');
        TEST_RESULTS.errors.forEach((error, i) => {
            console.log(`${i + 1}. ${error}`);
        });
    }
    
    return TEST_RESULTS;
}

function testFunctionExistence() {
    const requiredFunctions = [
        // Utils
        'showNotification', 'showSuccess', 'showError', 'showWarning', 'showInfo',
        'confirmAction', 'validateEmail', 'validateRequired', 'formatErrorMessage',
        'formatDate', 'formatCurrency',
        
        // API
        'getAuthHeaders', 'apiRequest', 'apiGet', 'apiPost', 'apiPut', 'apiDelete',
        'fetchCustomers', 'fetchDevices', 'fetchSubscriptions', 'fetchInvoices',
        'fetchSupportTickets', 'createCustomer', 'updateCustomer', 'deleteCustomer',
        'getDeviceStatus', 'getDeviceBandwidth', 'getDeviceHealth',
        'activateSubscription', 'deactivateSubscription', 'modifySubscription',
        'generateInvoice', 'processPayment', 'getOutstandingBalance',
        'listBridgeHosts', 'listDHCPLeases', 'mikrotikPing', 'mikrotikArpPing',
        'generateRadiusConfig', 'fetchMikrotikDevices',
        
        // App
        'showLoading', 'showSection', 'loadSectionData', 'loadCustomers',
        'loadDevices', 'loadSubscriptions', 'loadInvoices', 'loadSupportTickets',
        'loadTariffs', 'showCustomerForm', 'showDeviceForm', 'showSubscriptionForm',
        'showTariffForm', 'filterCustomers', 'filterSubscriptions', 'filterInvoices',
        'filterTariffs', 'closeModal', 'initApp'
    ];

    let missing = [];
    requiredFunctions.forEach(func => {
        if (typeof window[func] !== 'function') {
            missing.push(func);
        }
    });

    test('All required functions exist', () => {
        return missing.length === 0;
    });

    if (missing.length > 0) {
        console.warn(`⚠️ Missing functions: ${missing.join(', ')}`);
    }
}

function testUtilityFunctions() {
    test('validateEmail - valid email', () => {
        return validateEmail('test@example.com') === true;
    });

    test('validateEmail - invalid email', () => {
        return validateEmail('invalid-email') === false;
    });

    test('validateRequired - missing fields', () => {
        const errors = validateRequired({ name: 'test', email: '' }, ['name', 'email']);
        return errors.length > 0 && errors.includes('email is required');
    });

    test('validateRequired - all fields present', () => {
        const errors = validateRequired({ name: 'test', email: 'test@test.com' }, ['name', 'email']);
        return errors.length === 0;
    });

    test('validateRequired - zero is valid', () => {
        // Zero should be valid (not treated as missing)
        const errors = validateRequired({ bandwidthDown: 0, bandwidthUp: 50, price: 99.99 }, ['bandwidthDown', 'bandwidthUp', 'price']);
        return errors.length === 0; // Should pass because 0 is a valid number
    });

    test('validateRequired - zero is valid', () => {
        // Zero should be valid (not treated as missing)
        const errors = validateRequired({ bandwidthDown: 0, bandwidthUp: 50, price: 99.99 }, ['bandwidthDown', 'bandwidthUp', 'price']);
        return errors.length === 0; // Should pass because 0 is a valid number
    });

    test('formatErrorMessage - string', () => {
        const msg = formatErrorMessage('Simple error');
        return msg === 'Simple error';
    });

    test('formatErrorMessage - object with message', () => {
        const msg = formatErrorMessage({ message: 'Error message' });
        return msg === 'Error message';
    });

    test('formatDate - valid date', () => {
        const formatted = formatDate('2025-12-30');
        return formatted !== 'N/A' && formatted.length > 0;
    });

    test('formatDate - invalid date', () => {
        const formatted = formatDate(null);
        return formatted === 'N/A';
    });
}

function testUIFunctions() {
    test('showLoading - show', () => {
        // Create overlay if it doesn't exist (for testing)
        let overlay = document.getElementById('loading-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'loading-overlay';
            overlay.style.display = 'none';
            document.body.appendChild(overlay);
        }
        showLoading(true);
        overlay = document.getElementById('loading-overlay');
        return overlay && overlay.style.display === 'flex';
    });

    test('showLoading - hide', () => {
        showLoading(false);
        const overlay = document.getElementById('loading-overlay');
        return overlay && (overlay.style.display === 'none' || overlay.style.display === '');
    });

    test('showSuccess notification', () => {
        showSuccess('Test success');
        const notification = document.querySelector('.notification');
        return notification !== null && notification.classList.contains('notification-success');
    });

    test('showError notification', () => {
        showError('Test error');
        const notification = document.querySelector('.notification');
        return notification !== null && notification.classList.contains('notification-error');
    });

    test('closeModal function exists', () => {
        return typeof closeModal === 'function';
    });
}

async function testFormFunctions() {
    // Test form showing functions
    await testAsync('showCustomerForm - creates form', async () => {
        showCustomerForm();
        await new Promise(resolve => setTimeout(resolve, 100));
        const form = document.getElementById('customer-form');
        return form !== null;
    });

    await testAsync('showDeviceForm - creates form', async () => {
        showDeviceForm();
        await new Promise(resolve => setTimeout(resolve, 100));
        const form = document.getElementById('device-form');
        return form !== null;
    });

    await testAsync('showSubscriptionForm - creates form', async () => {
        await showSubscriptionForm();
        await new Promise(resolve => setTimeout(resolve, 100));
        const form = document.getElementById('subscription-form');
        return form !== null;
    });

    await testAsync('showTariffForm - creates form', async () => {
        showTariffForm();
        await new Promise(resolve => setTimeout(resolve, 100));
        const form = document.getElementById('tariff-form');
        return form !== null;
    });

    await testAsync('showInvoiceForm - creates form', async () => {
        showInvoiceForm();
        await new Promise(resolve => setTimeout(resolve, 100));
        const form = document.getElementById('invoice-form');
        return form !== null;
    });

    await testAsync('showTicketForm - creates form', async () => {
        showTicketForm();
        await new Promise(resolve => setTimeout(resolve, 100));
        const form = document.getElementById('ticket-form');
        return form !== null;
    });
}

function testAPIFunctions() {
    test('CONFIG exists', () => {
        return typeof CONFIG !== 'undefined' && CONFIG.API_URL;
    });

    test('getAuthHeaders returns object', () => {
        const headers = getAuthHeaders();
        return typeof headers === 'object' && headers['Content-Type'] === 'application/json';
    });

    test('API endpoints defined', () => {
        return CONFIG.ENDPOINTS && 
               CONFIG.ENDPOINTS.customers && 
               CONFIG.ENDPOINTS.devices &&
               CONFIG.ENDPOINTS.subscriptions;
    });
}

function testNavigation() {
    test('showSection function exists', () => {
        return typeof showSection === 'function';
    });

    test('loadSectionData function exists', () => {
        return typeof loadSectionData === 'function';
    });

    // Test if all sections exist in HTML
    const sections = ['customers', 'devices', 'subscriptions', 'invoices', 'support-tickets', 'mikrotik-devices', 'internet-tariffs'];
    sections.forEach(section => {
        test(`Section ${section} exists in DOM`, () => {
            const el = document.getElementById(`${section}-section`);
            return el !== null;
        });
    });
}

function testFilterFunctions() {
    test('filterCustomers function exists', () => {
        return typeof filterCustomers === 'function';
    });

    test('filterSubscriptions function exists', () => {
        return typeof filterSubscriptions === 'function';
    });

    test('filterInvoices function exists', () => {
        return typeof filterInvoices === 'function';
    });

    test('filterTariffs function exists', () => {
        return typeof filterTariffs === 'function';
    });
}

// Export for use in browser console
if (typeof window !== 'undefined') {
    window.runFrontendTests = runAllTests;
    window.testResults = TEST_RESULTS;
    console.log('✅ Test script loaded! Run: runFrontendTests()');
}

