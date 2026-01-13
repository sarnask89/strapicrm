// API Utility Functions

/**
 * Get authentication headers
 */
function getAuthHeaders() {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.token);
    const headers = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

/**
 * Make API request
 */
async function apiRequest(endpoint, options = {}) {
    const url = `${CONFIG.API_URL}${endpoint}`;
    const config = {
        headers: getAuthHeaders(),
        ...options,
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            // Log full error details for debugging
            console.error('API Error Details:', {
                url,
                status: response.status,
                statusText: response.statusText,
                error: data.error,
                data: data
            });
            throw new Error(data.error?.message || data.error?.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * GET request
 */
async function apiGet(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return apiRequest(url, { method: 'GET' });
}

/**
 * POST request
 */
async function apiPost(endpoint, data) {
    return apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

/**
 * PUT request
 */
async function apiPut(endpoint, data) {
    return apiRequest(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

/**
 * DELETE request
 */
async function apiDelete(endpoint) {
    return apiRequest(endpoint, { method: 'DELETE' });
}

/**
 * Fetch customers
 */
async function fetchCustomers() {
    try {
        const response = await apiGet(CONFIG.ENDPOINTS.customers, { populate: '*' });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching customers:', error);
        return [];
    }
}

/**
 * Fetch devices
 */
async function fetchDevices() {
    try {
        const response = await apiGet(CONFIG.ENDPOINTS.devices, { populate: '*' });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching devices:', error);
        return [];
    }
}

/**
 * Fetch subscriptions
 */
async function fetchSubscriptions() {
    try {
        const response = await apiGet(CONFIG.ENDPOINTS.subscriptions, { populate: '*' });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        return [];
    }
}

/**
 * Fetch invoices
 */
async function fetchInvoices() {
    try {
        const response = await apiGet(CONFIG.ENDPOINTS.invoices, { populate: '*' });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching invoices:', error);
        return [];
    }
}

/**
 * Fetch support tickets
 */
async function fetchSupportTickets() {
    try {
        const response = await apiGet(CONFIG.ENDPOINTS.supportTickets, { populate: '*' });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching support tickets:', error);
        return [];
    }
}

/**
 * Create customer
 */
async function createCustomer(customerData) {
    return apiPost(CONFIG.ENDPOINTS.customers, { data: customerData });
}

/**
 * Update customer
 */
async function updateCustomer(id, customerData) {
    return apiPut(`${CONFIG.ENDPOINTS.customers}/${id}`, { data: customerData });
}

/**
 * Delete customer
 */
async function deleteCustomer(id) {
    return apiDelete(`${CONFIG.ENDPOINTS.customers}/${id}`);
}

/**
 * Get device status (requires auth)
 */
async function getDeviceStatus(deviceId) {
    return apiGet(`${CONFIG.ENDPOINTS.devices}/${deviceId}/status`);
}

/**
 * Get device bandwidth (requires auth)
 */
async function getDeviceBandwidth(deviceId) {
    return apiGet(`${CONFIG.ENDPOINTS.devices}/${deviceId}/bandwidth`);
}

/**
 * Get device health (requires auth)
 */
async function getDeviceHealth(deviceId) {
    return apiGet(`${CONFIG.ENDPOINTS.devices}/${deviceId}/health`);
}

// ========== SUBSCRIPTION FUNCTIONS ==========

/**
 * Activate subscription (requires auth)
 */
async function activateSubscription(subscriptionId) {
    return apiPost(`${CONFIG.ENDPOINTS.subscriptions}/${subscriptionId}/activate`, {});
}

/**
 * Deactivate subscription (requires auth)
 */
async function deactivateSubscription(subscriptionId) {
    return apiPost(`${CONFIG.ENDPOINTS.subscriptions}/${subscriptionId}/deactivate`, {});
}

/**
 * Modify subscription (requires auth)
 */
async function modifySubscription(subscriptionId, newPlan) {
    return apiPost(`${CONFIG.ENDPOINTS.subscriptions}/${subscriptionId}/modify`, { newPlan });
}

/**
 * Create subscription
 */
async function createSubscription(subscriptionData) {
    // Ensure we don't send null values for relations
    const cleanData = { ...subscriptionData };
    
    // Generate subscriptionId if not provided
    if (!cleanData.subscriptionId || cleanData.subscriptionId === null || cleanData.subscriptionId === '') {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        cleanData.subscriptionId = `SUB-${timestamp}-${random}`;
    }
    
    // Remove any relation fields that are null/undefined/empty string (but keep subscriptionId)
    const relationFields = ['customer', 'devices', 'invoices'];
    relationFields.forEach(field => {
        if (cleanData[field] === null || cleanData[field] === undefined || cleanData[field] === '') {
            delete cleanData[field];
        }
    });
    
    // Remove any undefined/null/empty string values (but keep subscriptionId)
    Object.keys(cleanData).forEach(key => {
        if (key !== 'subscriptionId' && (cleanData[key] === undefined || cleanData[key] === null || cleanData[key] === '')) {
            delete cleanData[key];
        }
    });
    
    console.log('createSubscription - sending:', cleanData);
    console.log('createSubscription - original:', subscriptionData);
    return apiPost(CONFIG.ENDPOINTS.subscriptions, { data: cleanData });
}

/**
 * Update subscription
 */
async function updateSubscription(id, subscriptionData) {
    // Ensure we don't send null values for relations
    const cleanData = { ...subscriptionData };
    // Remove any relation fields that are null/undefined
    if (cleanData.customer === null || cleanData.customer === undefined) {
        delete cleanData.customer;
    }
    if (cleanData.devices === null || cleanData.devices === undefined) {
        delete cleanData.devices;
    }
    if (cleanData.invoices === null || cleanData.invoices === undefined) {
        delete cleanData.invoices;
    }
    return apiPut(`${CONFIG.ENDPOINTS.subscriptions}/${id}`, { data: cleanData });
}

/**
 * Delete subscription
 */
async function deleteSubscription(id) {
    return apiDelete(`${CONFIG.ENDPOINTS.subscriptions}/${id}`);
}

// ========== INVOICE FUNCTIONS ==========

/**
 * Generate invoice (requires auth)
 */
async function generateInvoice(subscriptionId, options = {}) {
    return apiPost(`${CONFIG.ENDPOINTS.invoices}/generate`, {
        subscriptionId,
        options
    });
}

/**
 * Process payment for invoice (requires auth)
 */
async function processPayment(invoiceId, paymentData) {
    return apiPost(`${CONFIG.ENDPOINTS.invoices}/${invoiceId}/process-payment`, paymentData);
}

/**
 * Get outstanding balance for customer (requires auth)
 */
async function getOutstandingBalance(customerId) {
    return apiGet(`${CONFIG.ENDPOINTS.invoices}/customer/${customerId}/outstanding`);
}

/**
 * Create invoice
 */
async function createInvoice(invoiceData) {
    return apiPost(CONFIG.ENDPOINTS.invoices, { data: invoiceData });
}

/**
 * Update invoice
 */
async function updateInvoice(id, invoiceData) {
    return apiPut(`${CONFIG.ENDPOINTS.invoices}/${id}`, { data: invoiceData });
}

/**
 * Delete invoice
 */
async function deleteInvoice(id) {
    return apiDelete(`${CONFIG.ENDPOINTS.invoices}/${id}`);
}

// ========== DEVICE FUNCTIONS ==========

/**
 * Create device
 */
async function createDevice(deviceData) {
    return apiPost(CONFIG.ENDPOINTS.devices, { data: deviceData });
}

/**
 * Update device
 */
async function updateDevice(id, deviceData) {
    return apiPut(`${CONFIG.ENDPOINTS.devices}/${id}`, { data: deviceData });
}

/**
 * Delete device
 */
async function deleteDevice(id) {
    return apiDelete(`${CONFIG.ENDPOINTS.devices}/${id}`);
}

// ========== SUPPORT TICKET FUNCTIONS ==========

/**
 * Create support ticket
 */
async function createSupportTicket(ticketData) {
    return apiPost(CONFIG.ENDPOINTS.supportTickets, { data: ticketData });
}

/**
 * Update support ticket
 */
async function updateSupportTicket(id, ticketData) {
    return apiPut(`${CONFIG.ENDPOINTS.supportTickets}/${id}`, { data: ticketData });
}

/**
 * Delete support ticket
 */
async function deleteSupportTicket(id) {
    return apiDelete(`${CONFIG.ENDPOINTS.supportTickets}/${id}`);
}

// ========== MIKROTIK DEVICE FUNCTIONS ==========

/**
 * List bridge hosts (requires auth)
 */
async function listBridgeHosts(mikrotikDeviceId) {
    return apiGet(`${CONFIG.ENDPOINTS.mikrotikDevices}/${mikrotikDeviceId}/bridge-hosts`);
}

/**
 * List DHCP leases (requires auth)
 */
async function listDHCPLeases(mikrotikDeviceId, filters = {}) {
    return apiGet(`${CONFIG.ENDPOINTS.mikrotikDevices}/${mikrotikDeviceId}/dhcp-leases`, filters);
}

/**
 * Execute DHCP lease print (requires auth)
 */
async function executeDHCPLeasePrint(mikrotikDeviceId, filters = {}) {
    return apiGet(`${CONFIG.ENDPOINTS.mikrotikDevices}/${mikrotikDeviceId}/dhcp-lease-print`, filters);
}

/**
 * Ping from MikroTik device (requires auth)
 */
async function mikrotikPing(mikrotikDeviceId, target, options = {}) {
    return apiPost(`${CONFIG.ENDPOINTS.mikrotikDevices}/${mikrotikDeviceId}/ping`, {
        target,
        ...options
    });
}

/**
 * ARP ping from MikroTik device (requires auth)
 */
async function mikrotikArpPing(mikrotikDeviceId, target, options = {}) {
    return apiPost(`${CONFIG.ENDPOINTS.mikrotikDevices}/${mikrotikDeviceId}/arp-ping`, {
        target,
        ...options
    });
}

/**
 * Generate Radius config (requires auth)
 */
async function generateRadiusConfig(mikrotikDeviceId, userData, radiusConfig = null, applyConfig = false) {
    return apiPost(`${CONFIG.ENDPOINTS.mikrotikDevices}/${mikrotikDeviceId}/generate-radius-config`, {
        userData,
        radiusConfig,
        applyConfig
    });
}

/**
 * Fetch MikroTik devices
 */
async function fetchMikrotikDevices() {
    try {
        const response = await apiGet(CONFIG.ENDPOINTS.mikrotikDevices, { populate: '*' });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching MikroTik devices:', error);
        return [];
    }
}

/**
 * Create MikroTik device
 */
async function createMikrotikDevice(deviceData) {
    const cleanData = { ...deviceData };
    return apiPost(CONFIG.ENDPOINTS.mikrotikDevices, { data: cleanData });
}

/**
 * Update MikroTik device
 */
async function updateMikrotikDevice(id, deviceData) {
    const cleanData = { ...deviceData };
    return apiPut(`${CONFIG.ENDPOINTS.mikrotikDevices}/${id}`, { data: cleanData });
}

/**
 * Delete MikroTik device
 */
async function deleteMikrotikDevice(id) {
    return apiDelete(`${CONFIG.ENDPOINTS.mikrotikDevices}/${id}`);
}

// ========== REMOTE COMMAND FUNCTIONS ==========

/**
 * Execute remote command (requires auth)
 */
async function executeRemoteCommand(commandId, commandData = {}) {
    return apiPost(`${CONFIG.ENDPOINTS.remoteCommands}/${commandId}/execute`, commandData);
}

/**
 * Fetch remote commands
 */
async function fetchRemoteCommands() {
    try {
        const response = await apiGet(CONFIG.ENDPOINTS.remoteCommands, { populate: '*' });
        return response.data || [];
    } catch (error) {
        console.error('Error fetching remote commands:', error);
        return [];
    }
}

