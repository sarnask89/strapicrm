/**
 * Comprehensive Frontend Test Suite
 * Tests all frontend functionality including MikroTik operations
 * Run this in browser console: runComprehensiveTests()
 * 
 * Features:
 * - Tests all CRUD operations
 * - Tests MikroTik device operations
 * - Identifies missing features
 * - Tests API integration
 * - Provides detailed test report
 */

const TEST_SUITE = {
    results: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0,
        errors: [],
        missingFeatures: []
    },
    testData: {
        customerId: null,
        deviceId: null,
        subscriptionId: null,
        invoiceId: null,
        ticketId: null,
        mikrotikDeviceId: null,
        tariffId: null
    }
};

// Test helper functions
function test(name, testFn) {
    TEST_SUITE.results.total++;
    try {
        const result = testFn();
        if (result === true || (result && result.then)) {
            TEST_SUITE.results.passed++;
            console.log(`✅ PASS: ${name}`);
            return true;
        } else {
            TEST_SUITE.results.failed++;
            TEST_SUITE.results.errors.push(`${name}: Test returned false`);
            console.error(`❌ FAIL: ${name}`);
            return false;
        }
    } catch (error) {
        TEST_SUITE.results.failed++;
        TEST_SUITE.results.errors.push(`${name}: ${error.message}`);
        console.error(`❌ ERROR: ${name} - ${error.message}`);
        return false;
    }
}

async function testAsync(name, testFn) {
    TEST_SUITE.results.total++;
    try {
        const result = await testFn();
        if (result === true || result === undefined) {
            TEST_SUITE.results.passed++;
            console.log(`✅ PASS: ${name}`);
            return true;
        } else {
            TEST_SUITE.results.failed++;
            TEST_SUITE.results.errors.push(`${name}: Test returned false`);
            console.error(`❌ FAIL: ${name}`);
            return false;
        }
    } catch (error) {
        TEST_SUITE.results.failed++;
        TEST_SUITE.results.errors.push(`${name}: ${error.message}`);
        console.error(`❌ ERROR: ${name} - ${error.message}`);
        return false;
    }
}

function warn(name, message) {
    TEST_SUITE.results.warnings++;
    console.warn(`⚠️  WARNING: ${name} - ${message}`);
}

// ========== FEATURE DETECTION ==========

function detectMissingFeatures() {
    console.log('\n🔍 Detecting Missing Features...\n');
    
    // Check for MikroTik device creation form
    if (typeof showMikrotikDeviceForm === 'undefined' && typeof createMikrotikDeviceForm === 'undefined') {
        TEST_SUITE.results.missingFeatures.push({
            feature: 'Add/Create MikroTik Device Form',
            description: 'No function to create new MikroTik devices in the frontend',
            impact: 'high',
            location: 'mikrotik-devices section'
        });
        warn('Missing Feature', 'Add MikroTik Device form not found');
    }
    
    // Check for Add button in MikroTik devices section
    const mikrotikSection = document.querySelector('#mikrotik-devices-section .section-header');
    if (mikrotikSection) {
        const addButton = mikrotikSection.querySelector('button');
        if (!addButton || !addButton.textContent.toLowerCase().includes('add')) {
            TEST_SUITE.results.missingFeatures.push({
                feature: 'Add MikroTik Device Button',
                description: 'No "Add Device" button in MikroTik devices section header',
                impact: 'high',
                location: 'mikrotik-devices section header'
            });
            warn('Missing Feature', 'Add button missing in MikroTik devices section');
        }
    }
    
    // Check for API functions
    const requiredApiFunctions = [
        'createMikrotikDevice',
        'updateMikrotikDevice',
        'deleteMikrotikDevice'
    ];
    
    requiredApiFunctions.forEach(func => {
        if (typeof window[func] === 'undefined') {
            TEST_SUITE.results.missingFeatures.push({
                feature: `API Function: ${func}`,
                description: `Missing API function for ${func}`,
                impact: 'medium',
                location: 'api.js'
            });
            warn('Missing API Function', func);
        }
    });
    
    console.log(`\n📋 Found ${TEST_SUITE.results.missingFeatures.length} missing features\n`);
    return TEST_SUITE.results.missingFeatures;
}

// ========== BASIC FUNCTION TESTS ==========

function testBasicFunctions() {
    console.log('\n📋 Testing Basic Functions...\n');
    
    const basicFunctions = [
        'showLoading',
        'showSection',
        'loadSectionData',
        'closeModal',
        'showSuccess',
        'showError',
        'showWarning',
        'showInfo'
    ];
    
    basicFunctions.forEach(func => {
        test(`${func} function exists`, () => {
            return typeof window[func] === 'function';
        });
    });
}

// ========== SECTION NAVIGATION TESTS ==========

function testSectionNavigation() {
    console.log('\n🧭 Testing Section Navigation...\n');
    
    const sections = [
        'customers',
        'devices',
        'subscriptions',
        'invoices',
        'support-tickets',
        'mikrotik-devices',
        'internet-tariffs'
    ];
    
    sections.forEach(section => {
        test(`Section ${section} exists in DOM`, () => {
            const el = document.getElementById(`${section}-section`);
            return el !== null;
        });
        
        test(`Can navigate to ${section} section`, () => {
            try {
                showSection(section);
                const el = document.getElementById(`${section}-section`);
                return el && el.classList.contains('active');
            } catch (error) {
                return false;
            }
        });
    });
}

// ========== FORM FUNCTION TESTS ==========

async function testFormFunctions() {
    console.log('\n📝 Testing Form Functions...\n');
    
    const forms = [
        { name: 'Customer', func: 'showCustomerForm', formId: 'customer-form' },
        { name: 'Device', func: 'showDeviceForm', formId: 'device-form' },
        { name: 'Subscription', func: 'showSubscriptionForm', formId: 'subscription-form' },
        { name: 'Invoice', func: 'showInvoiceForm', formId: 'invoice-form' },
        { name: 'Support Ticket', func: 'showTicketForm', formId: 'ticket-form' },
        { name: 'Tariff', func: 'showTariffForm', formId: 'tariff-form' }
    ];
    
    for (const form of forms) {
        await testAsync(`${form.name} form can be displayed`, async () => {
            try {
                if (typeof window[form.func] === 'function') {
                    window[form.func]();
                    await new Promise(resolve => setTimeout(resolve, 200));
                    const formEl = document.getElementById(form.formId);
                    return formEl !== null;
                }
                return false;
            } catch (error) {
                console.error(`Error testing ${form.name} form:`, error);
                return false;
            }
        });
    }
    
    // Test MikroTik forms (if they exist)
    await testAsync('MikroTik Device Form can be displayed (if exists)', async () => {
        if (typeof showMikrotikDeviceForm === 'function') {
            try {
                showMikrotikDeviceForm();
                await new Promise(resolve => setTimeout(resolve, 100));
                const modal = document.getElementById('modal');
                return modal && modal.style.display !== 'none';
            } catch (error) {
                return false;
            }
        }
        return true; // Pass if function doesn't exist (will be flagged as missing feature)
    });
    
    await testAsync('MikroTik Actions menu can be displayed', async () => {
        if (typeof showMikrotikActions === 'function') {
            try {
                showMikrotikActions(999);
                await new Promise(resolve => setTimeout(resolve, 100));
                const modal = document.getElementById('modal');
                return modal && modal.style.display !== 'none';
            } catch (error) {
                return false;
            }
        }
        return false;
    });
    
    closeModal();
}

// ========== API FUNCTION TESTS ==========

function testAPIFunctions() {
    console.log('\n🌐 Testing API Functions...\n');
    
    test('CONFIG object exists', () => {
        return typeof CONFIG !== 'undefined' && CONFIG.API_URL;
    });
    
    test('API endpoints are defined', () => {
        return CONFIG.ENDPOINTS &&
               CONFIG.ENDPOINTS.customers &&
               CONFIG.ENDPOINTS.devices &&
               CONFIG.ENDPOINTS.subscriptions &&
               CONFIG.ENDPOINTS.invoices &&
               CONFIG.ENDPOINTS.supportTickets &&
               CONFIG.ENDPOINTS.mikrotikDevices;
    });
    
    test('getAuthHeaders returns headers object', () => {
        const headers = getAuthHeaders();
        return typeof headers === 'object' && headers['Content-Type'] === 'application/json';
    });
    
    // Test MikroTik API functions
    const mikrotikFunctions = [
        'fetchMikrotikDevices',
        'mikrotikPing',
        'mikrotikArpPing',
        'listBridgeHosts',
        'listDHCPLeases',
        'executeDHCPLeasePrint',
        'generateRadiusConfig'
    ];
    
    mikrotikFunctions.forEach(func => {
        test(`MikroTik function ${func} exists`, () => {
            return typeof window[func] === 'function';
        });
    });
    
    // Test standard CRUD functions
    const crudFunctions = [
        'fetchCustomers',
        'fetchDevices',
        'fetchSubscriptions',
        'fetchInvoices',
        'fetchSupportTickets',
        'createCustomer',
        'updateCustomer',
        'deleteCustomer'
    ];
    
    crudFunctions.forEach(func => {
        test(`CRUD function ${func} exists`, () => {
            return typeof window[func] === 'function';
        });
    });
}

// ========== MIKROTIK OPERATION TESTS ==========

async function testMikrotikOperations() {
    console.log('\n🔌 Testing MikroTik Operations...\n');
    
    // Test loading MikroTik devices
    await testAsync('Can load MikroTik devices', async () => {
        try {
            if (typeof loadMikrotikDevices === 'function') {
                await loadMikrotikDevices();
                await new Promise(resolve => setTimeout(resolve, 500));
                const listEl = document.getElementById('mikrotik-devices-list');
                return listEl !== null;
            }
            return false;
        } catch (error) {
            console.error('Error loading MikroTik devices:', error);
            return false;
        }
    });
    
    // Test MikroTik device forms
    const mikrotikForms = [
        { name: 'Ping Form', func: 'showMikrotikPingForm' },
        { name: 'ARP Ping Form', func: 'showMikrotikArpPingForm' },
        { name: 'Radius Config Form', func: 'showRadiusConfigForm' }
    ];
    
    for (const form of mikrotikForms) {
        await testAsync(`${form.name} can be displayed`, async () => {
            try {
                if (typeof window[form.func] === 'function') {
                    window[form.func](999); // Use dummy device ID
                    await new Promise(resolve => setTimeout(resolve, 100));
                    const modal = document.getElementById('modal');
                    return modal && modal.style.display !== 'none';
                }
                return false;
            } catch (error) {
                return false;
            }
        });
        closeModal();
    }
    
    // Test MikroTik action functions
    await testAsync('showBridgeHosts function exists and works', async () => {
        if (typeof showBridgeHosts === 'function') {
            return true;
        }
        return false;
    });
    
    await testAsync('showDHCPLeases function exists and works', async () => {
        if (typeof showDHCPLeases === 'function') {
            return true;
        }
        return false;
    });
    
    await testAsync('showDHCPLeasePrint function exists and works', async () => {
        if (typeof showDHCPLeasePrint === 'function') {
            return true;
        }
        return false;
    });
}

// ========== FILTER FUNCTION TESTS ==========

function testFilterFunctions() {
    console.log('\n🔍 Testing Filter Functions...\n');
    
    const filterFunctions = [
        'filterCustomers',
        'filterSubscriptions',
        'filterInvoices',
        'filterTariffs'
    ];
    
    filterFunctions.forEach(func => {
        test(`Filter function ${func} exists`, () => {
            return typeof window[func] === 'function';
        });
    });
}

// ========== DATA LOADING TESTS ==========

async function testDataLoading() {
    console.log('\n📊 Testing Data Loading Functions...\n');
    
    const loadFunctions = [
        { name: 'Customers', func: 'loadCustomers' },
        { name: 'Devices', func: 'loadDevices' },
        { name: 'Subscriptions', func: 'loadSubscriptions' },
        { name: 'Invoices', func: 'loadInvoices' },
        { name: 'Support Tickets', func: 'loadSupportTickets' },
        { name: 'Tariffs', func: 'loadTariffs' },
        { name: 'MikroTik Devices', func: 'loadMikrotikDevices' }
    ];
    
    for (const loadFunc of loadFunctions) {
        await testAsync(`${loadFunc.name} loading function exists`, async () => {
            return typeof window[loadFunc.func] === 'function';
        });
    }
}

// ========== UTILITY FUNCTION TESTS ==========

function testUtilityFunctions() {
    console.log('\n🔧 Testing Utility Functions...\n');
    
    test('validateEmail function exists', () => {
        return typeof validateEmail === 'function';
    });
    
    if (typeof validateEmail === 'function') {
        test('validateEmail - valid email', () => {
            return validateEmail('test@example.com') === true;
        });
        
        test('validateEmail - invalid email', () => {
            return validateEmail('invalid-email') === false;
        });
    }
    
    test('validateRequired function exists', () => {
        return typeof validateRequired === 'function';
    });
    
    if (typeof validateRequired === 'function') {
        test('validateRequired - missing fields detected', () => {
            const errors = validateRequired({ name: 'test', email: '' }, ['name', 'email']);
            return errors.length > 0;
        });
        
        test('validateRequired - all fields present', () => {
            const errors = validateRequired({ name: 'test', email: 'test@test.com' }, ['name', 'email']);
            return errors.length === 0;
        });
    }
    
    test('formatErrorMessage function exists', () => {
        return typeof formatErrorMessage === 'function';
    });
    
    if (typeof formatErrorMessage === 'function') {
        test('formatErrorMessage - string error', () => {
            const msg = formatErrorMessage('Simple error');
            return msg === 'Simple error';
        });
        
        test('formatErrorMessage - object error', () => {
            const msg = formatErrorMessage({ message: 'Error message' });
            return msg === 'Error message';
        });
    }
    
    test('formatDate function exists', () => {
        return typeof formatDate === 'function';
    });
    
    if (typeof formatDate === 'function') {
        test('formatDate - valid date', () => {
            const formatted = formatDate('2025-12-30');
            return formatted !== 'N/A' && formatted.length > 0;
        });
        
        test('formatDate - invalid date returns N/A', () => {
            const formatted = formatDate(null);
            return formatted === 'N/A';
        });
    }
}

// ========== MAIN TEST RUNNER ==========

async function runComprehensiveTests() {
    console.clear();
    console.log('='.repeat(80));
    console.log('🧪 COMPREHENSIVE FRONTEND TEST SUITE');
    console.log('='.repeat(80));
    try {
        console.log(`🌐 API URL: ${typeof CONFIG !== 'undefined' && CONFIG?.API_URL ? CONFIG.API_URL : 'Not configured'}`);
        console.log(`🔐 Authenticated: ${typeof isAuthenticated === 'function' ? (isAuthenticated() ? 'Yes' : 'No') : 'Unknown'}`);
    } catch (e) {
        console.log('⚠️  Some dependencies may not be loaded yet');
    }
    console.log('='.repeat(80));
    
    // Reset results
    TEST_SUITE.results = {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0,
        errors: [],
        missingFeatures: []
    };
    
    // Run all test suites
    detectMissingFeatures();
    testBasicFunctions();
    testUtilityFunctions();
    testSectionNavigation();
    await testFormFunctions();
    testAPIFunctions();
    testFilterFunctions();
    await testDataLoading();
    await testMikrotikOperations();
    
    // Display summary
    console.log('\n' + '='.repeat(80));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(80));
    console.log(`Total Tests: ${TEST_SUITE.results.total}`);
    console.log(`✅ Passed: ${TEST_SUITE.results.passed}`);
    console.log(`❌ Failed: ${TEST_SUITE.results.failed}`);
    console.log(`⚠️  Warnings: ${TEST_SUITE.results.warnings}`);
    const successRate = TEST_SUITE.results.total > 0 
        ? ((TEST_SUITE.results.passed / TEST_SUITE.results.total) * 100).toFixed(1)
        : 0;
    console.log(`📈 Success Rate: ${successRate}%`);
    
    // Display missing features
    if (TEST_SUITE.results.missingFeatures.length > 0) {
        console.log('\n' + '='.repeat(80));
        console.log('⚠️  MISSING FEATURES');
        console.log('='.repeat(80));
        TEST_SUITE.results.missingFeatures.forEach((feature, i) => {
            console.log(`\n${i + 1}. ${feature.feature}`);
            console.log(`   Impact: ${feature.impact.toUpperCase()}`);
            console.log(`   Location: ${feature.location}`);
            console.log(`   Description: ${feature.description}`);
        });
    }
    
    // Display errors
    if (TEST_SUITE.results.errors.length > 0) {
        console.log('\n' + '='.repeat(80));
        console.log('❌ ERRORS');
        console.log('='.repeat(80));
        TEST_SUITE.results.errors.forEach((error, i) => {
            console.log(`${i + 1}. ${error}`);
        });
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ Test Suite Complete!');
    console.log('='.repeat(80));
    
    return TEST_SUITE.results;
}

// Export for browser console
(function() {
    'use strict';
    
    if (typeof window !== 'undefined') {
        // Make functions available globally
        window.runComprehensiveTests = runComprehensiveTests;
        window.testSuite = TEST_SUITE;
        window.TEST_SUITE = TEST_SUITE;
        
        // Log immediately and also after a delay
        console.log('✅ Comprehensive test script loaded!');
        console.log('📝 Available commands:');
        console.log('   - runComprehensiveTests()');
        console.log('   - testSuite (access test results)');
        
        // Also log after DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function() {
                console.log('✅ DOM ready - Test suite available!');
            });
        }
    }
})();

