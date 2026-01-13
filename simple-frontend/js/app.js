// Main Application Logic

/**
 * Show loading overlay
 */
function showLoading(show) {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = show ? 'flex' : 'none';
    } else {
        console.warn('Loading overlay element not found');
    }
}

/**
 * Show section
 */
function showSection(sectionName, clickedElement) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(`${sectionName}-section`).classList.add('active');
    
    // Add active class to tab
    if (clickedElement) {
        clickedElement.classList.add('active');
    } else {
        // Fallback: find the button by text content
        document.querySelectorAll('.tab-btn').forEach(btn => {
            if (btn.textContent.trim().toLowerCase() === sectionName.replace('-', ' ')) {
                btn.classList.add('active');
            }
        });
    }
    
    // Load data for this section
    loadSectionData(sectionName);
}

/**
 * Load data for section
 */
async function loadSectionData(sectionName) {
    switch(sectionName) {
        case 'customers':
            await loadCustomers();
            break;
        case 'devices':
            await loadDevices();
            break;
        case 'subscriptions':
            await loadSubscriptions();
            break;
        case 'invoices':
            await loadInvoices();
            break;
        case 'support-tickets':
            await loadSupportTickets();
            break;
        case 'mikrotik-devices':
            await loadMikrotikDevices();
            break;
        case 'internet-tariffs':
            await loadTariffs();
            break;
    }
}

/**
 * Load all data
 */
async function loadAllData() {
    await loadCustomers();
    await loadDevices();
    await loadSubscriptions();
    await loadInvoices();
    await loadSupportTickets();
    await loadMikrotikDevices();
}

// Store customers data for filtering
let allCustomersData = [];

/**
 * Load customers
 */
async function loadCustomers() {
    const listEl = document.getElementById('customers-list');
    listEl.innerHTML = '<p class="loading">Loading customers...</p>';
    
    const customers = await fetchCustomers();
    allCustomersData = customers; // Store for filtering
    
    // Load outstanding balances for all customers
    await loadCustomerOutstandingBalances(customers);
    
    // Calculate and display statistics
    displayCustomerStats(customers);
    
    // Display customers
    displayCustomers(customers);
}

/**
 * Load outstanding balances for customers
 */
async function loadCustomerOutstandingBalances(customers) {
    for (const customer of customers) {
        try {
            if (isAuthenticated()) {
                const balance = await getOutstandingBalance(customer.id);
                customer.outstandingBalance = balance.data || { total: 0, currency: 'PLN' };
            }
        } catch (error) {
            console.error(`Error loading balance for customer ${customer.id}:`, error);
            customer.outstandingBalance = { total: 0, currency: 'PLN' };
        }
    }
}

/**
 * Display customer statistics (like LMS)
 */
function displayCustomerStats(customers) {
    const statsEl = document.getElementById('customers-stats');
    if (!statsEl) return;
    
    const attrs = customers.map(c => c.attributes || c);
    const active = attrs.filter(c => c.accountStatus === 'active').length;
    const pending = attrs.filter(c => c.accountStatus === 'pending').length;
    const suspended = attrs.filter(c => c.accountStatus === 'suspended').length;
    const cancelled = attrs.filter(c => c.accountStatus === 'cancelled').length;
    
    // Calculate total debt
    let totalDebt = 0;
    customers.forEach(c => {
        if (c.outstandingBalance && c.outstandingBalance.total) {
            totalDebt += parseFloat(c.outstandingBalance.total) || 0;
        }
    });
    
    const debtCount = customers.filter(c => c.outstandingBalance && parseFloat(c.outstandingBalance.total || 0) > 0).length;
    
    statsEl.innerHTML = `
        <div class="stat-card" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 24px; font-weight: bold; color: #2ecc71;">${active}</div>
            <div style="color: #7f8c8d; font-size: 14px;">Active</div>
        </div>
        <div class="stat-card" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 24px; font-weight: bold; color: #f39c12;">${pending}</div>
            <div style="color: #7f8c8d; font-size: 14px;">Pending</div>
        </div>
        <div class="stat-card" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 24px; font-weight: bold; color: #e67e22;">${suspended}</div>
            <div style="color: #7f8c8d; font-size: 14px;">Suspended</div>
        </div>
        <div class="stat-card" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 24px; font-weight: bold; color: #e74c3c;">${cancelled}</div>
            <div style="color: #7f8c8d; font-size: 14px;">Cancelled</div>
        </div>
        <div class="stat-card" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 24px; font-weight: bold; color: #c0392b;">${debtCount}</div>
            <div style="color: #7f8c8d; font-size: 14px;">With Debt</div>
            <div style="color: #c0392b; font-size: 12px; margin-top: 5px;">${totalDebt.toFixed(2)} PLN</div>
        </div>
        <div class="stat-card" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 24px; font-weight: bold; color: #2c3e50;">${customers.length}</div>
            <div style="color: #7f8c8d; font-size: 14px;">Total</div>
        </div>
    `;
}

/**
 * Display customers
 */
function displayCustomers(customers) {
    const listEl = document.getElementById('customers-list');
    
    if (customers.length === 0) {
        listEl.innerHTML = '<p class="empty">No customers found</p>';
        return;
    }
    
    listEl.innerHTML = customers.map(customer => {
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = customer.attributes || customer;
        const balance = customer.outstandingBalance || { total: 0, currency: 'PLN' };
        const hasDebt = parseFloat(balance.total || 0) > 0;
        
        return `
            <div class="card" data-customer-id="${customer.id}" data-status="${attrs.accountStatus || 'pending'}">
                <div class="card-header">
                    <h3>${attrs.firstName || ''} ${attrs.lastName || ''}</h3>
                    <span class="badge badge-${attrs.accountStatus || 'pending'}">${attrs.accountStatus || 'pending'}</span>
                </div>
                <div class="card-body">
                    <p><strong>ID:</strong> ${attrs.customerId || customer.id}</p>
                    <p><strong>Email:</strong> ${attrs.email || 'N/A'}</p>
                    <p><strong>Phone:</strong> ${attrs.phone || 'N/A'}</p>
                    <p><strong>City:</strong> ${attrs.city || 'N/A'}</p>
                    <p><strong>Status:</strong> ${attrs.accountStatus || 'pending'}</p>
                    ${hasDebt ? `<p style="color: #e74c3c;"><strong>Outstanding Balance:</strong> ${parseFloat(balance.total).toFixed(2)} ${balance.currency || 'PLN'}</p>` : ''}
                </div>
                <div class="card-actions">
                    ${isAuthenticated() ? `<button class="btn-small" onclick="viewCustomerBalance(${customer.id})">Balance</button>` : ''}
                    <button class="btn-small" onclick="editCustomer(${customer.id})">Edit</button>
                    <button class="btn-small btn-danger" onclick="deleteCustomerById(${customer.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Filter customers
 */
function filterCustomers() {
    const searchTerm = (document.getElementById('customer-search')?.value || '').toLowerCase();
    const statusFilter = document.getElementById('customer-status-filter')?.value || '';
    
    let filtered = allCustomersData;
    
    // Filter by status
    if (statusFilter) {
        filtered = filtered.filter(customer => {
            const attrs = customer.attributes || customer;
            return attrs.accountStatus === statusFilter;
        });
    }
    
    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(customer => {
            const attrs = customer.attributes || customer;
            const searchable = [
                attrs.firstName || '',
                attrs.lastName || '',
                attrs.email || '',
                attrs.phone || '',
                attrs.city || '',
                attrs.customerId || customer.id.toString()
            ].join(' ').toLowerCase();
            return searchable.includes(searchTerm);
        });
    }
    
    displayCustomers(filtered);
}

/**
 * View customer outstanding balance
 */
async function viewCustomerBalance(customerId) {
    showLoading(true);
    try {
        const result = await getOutstandingBalance(customerId);
        showLoading(false);
        
        const modalBody = document.getElementById('modal-body');
        const balance = result.data || {};
        modalBody.innerHTML = `
            <h2>Outstanding Balance</h2>
            <div style="text-align: left; padding: 20px;">
                <p><strong>Total Outstanding:</strong> ${parseFloat(balance.total || 0).toFixed(2)} ${balance.currency || 'PLN'}</p>
                <p><strong>Invoice Count:</strong> ${balance.invoiceCount || 0}</p>
                ${balance.invoices ? `
                    <h3 style="margin-top: 20px;">Outstanding Invoices:</h3>
                    <ul style="list-style: none; padding: 0;">
                        ${balance.invoices.map(inv => `
                            <li style="padding: 10px; margin: 5px 0; background: #f5f5f5; border-radius: 4px;">
                                Invoice #${inv.invoiceNumber || inv.id}: ${parseFloat(inv.amount || 0).toFixed(2)} ${inv.currency || 'PLN'}
                                <br><small>Due: ${inv.dueDate ? formatDate(inv.dueDate) : 'N/A'}</small>
                            </li>
                        `).join('')}
                    </ul>
                ` : ''}
            </div>
        `;
        document.getElementById('modal').style.display = 'block';
    } catch (error) {
        showLoading(false);
        showError('Error loading balance: ' + formatErrorMessage(error));
    }
}

/**
 * Load devices
 */
async function loadDevices() {
    const listEl = document.getElementById('devices-list');
    listEl.innerHTML = '<p class="loading">Loading devices...</p>';
    
    const devices = await fetchDevices();
    
    if (devices.length === 0) {
        listEl.innerHTML = '<p class="empty">No devices found</p>';
        return;
    }
    
    listEl.innerHTML = devices.map(device => {
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = device.attributes || device;
        const customer = device.customer || {};
        const customerAttrs = customer.attributes || customer;
        const subscription = device.subscription || {};
        const subscriptionAttrs = subscription.attributes || subscription;
        return `
            <div class="card">
                <div class="card-header">
                    <h3>${attrs.hostname || attrs.deviceId || `Device ${device.id}`}</h3>
                    <span class="badge badge-${attrs.status || 'unknown'}">${attrs.status || 'unknown'}</span>
                </div>
                <div class="card-body">
                    <p><strong>Device ID:</strong> ${attrs.deviceId || device.id}</p>
                    <p><strong>Type:</strong> ${attrs.deviceType || 'N/A'}</p>
                    <p><strong>IP Address:</strong> ${attrs.ipAddress || 'N/A'}</p>
                    <p><strong>MAC Address:</strong> ${attrs.macAddress || 'N/A'}</p>
                    <p><strong>Location:</strong> ${attrs.location || 'N/A'}</p>
                    <p><strong>Customer:</strong> ${customerAttrs.firstName || 'N/A'} ${customerAttrs.lastName || ''}</p>
                    <p><strong>Subscription:</strong> ${subscriptionAttrs.planName || 'N/A'}</p>
                </div>
                <div class="card-actions">
                    ${isAuthenticated() ? `
                        <button class="btn-small" onclick="checkDeviceStatus(${device.id})">Status</button>
                        <button class="btn-small" onclick="checkDeviceBandwidth(${device.id})">Bandwidth</button>
                        <button class="btn-small" onclick="checkDeviceHealth(${device.id})">Health</button>
                    ` : ''}
                    <button class="btn-small" onclick="editDevice(${device.id})">Edit</button>
                    <button class="btn-small btn-danger" onclick="deleteDeviceById(${device.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Store subscriptions data for filtering
let allSubscriptionsData = [];

/**
 * Load subscriptions
 */
async function loadSubscriptions() {
    const listEl = document.getElementById('subscriptions-list');
    listEl.innerHTML = '<p class="loading">Loading subscriptions...</p>';
    
    const subscriptions = await fetchSubscriptions();
    allSubscriptionsData = subscriptions; // Store for filtering
    
    displaySubscriptions(subscriptions);
}

/**
 * Display subscriptions
 */
function displaySubscriptions(subscriptions) {
    const listEl = document.getElementById('subscriptions-list');
    
    if (subscriptions.length === 0) {
        listEl.innerHTML = '<p class="empty">No subscriptions found</p>';
        return;
    }
    
    listEl.innerHTML = subscriptions.map(sub => {
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = sub.attributes || sub;
        const customer = sub.customer || {};
        const customerAttrs = customer.attributes || customer;
        const startDate = attrs.startDate ? new Date(attrs.startDate).toLocaleDateString() : 'N/A';
        const endDate = attrs.endDate ? new Date(attrs.endDate).toLocaleDateString() : 'N/A';
        return `
            <div class="card" data-subscription-id="${sub.id}">
                <div class="card-header">
                    <h3>${attrs.planName || `Subscription ${sub.id}`}</h3>
                    <span class="badge badge-${attrs.status || 'active'}">${attrs.status || 'active'}</span>
                </div>
                <div class="card-body">
                    <p><strong>Bandwidth:</strong> ${attrs.bandwidthDown || 0}↓ / ${attrs.bandwidthUp || 0}↑ Mbps</p>
                    <p><strong>Price:</strong> ${attrs.price || 0} ${attrs.currency || 'PLN'}</p>
                    <p><strong>Billing Cycle:</strong> ${attrs.billingCycle || 'monthly'}</p>
                    <p><strong>Start Date:</strong> ${startDate}</p>
                    <p><strong>End Date:</strong> ${endDate}</p>
                    <p><strong>Customer:</strong> ${customerAttrs.firstName || 'N/A'} ${customerAttrs.lastName || ''}</p>
                </div>
                <div class="card-actions">
                    <button class="btn-small" onclick="editSubscription(${sub.id})">Edit</button>
                    ${isAuthenticated() ? `
                        <button class="btn-small" onclick="activateSubscriptionById(${sub.id})">Activate</button>
                        <button class="btn-small" onclick="deactivateSubscriptionById(${sub.id})">Deactivate</button>
                        <button class="btn-small" onclick="showModifySubscriptionForm(${sub.id})">Modify</button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Filter subscriptions
 */
function filterSubscriptions() {
    const searchTerm = (document.getElementById('subscription-search')?.value || '').toLowerCase();
    
    let filtered = allSubscriptionsData;
    
    if (searchTerm) {
        filtered = filtered.filter(sub => {
            const attrs = sub.attributes || sub;
            const customer = sub.customer || {};
            const customerAttrs = customer.attributes || customer;
            const searchable = [
                attrs.planName || '',
                customerAttrs.firstName || '',
                customerAttrs.lastName || '',
                sub.id.toString()
            ].join(' ').toLowerCase();
            return searchable.includes(searchTerm);
        });
    }
    
    displaySubscriptions(filtered);
}

/**
 * Show modify subscription form
 */
async function showModifySubscriptionForm(subscriptionId) {
    const modalBody = document.getElementById('modal-body');
    
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.subscriptions}/${subscriptionId}`, { populate: '*' });
        const sub = response.data;
        const attrs = sub.attributes || sub;
        
        modalBody.innerHTML = `
            <h2>Modify Subscription</h2>
            <form id="modify-subscription-form" onsubmit="submitModifySubscription(event, ${subscriptionId})">
                <input type="text" id="modify-planName" value="${attrs.planName || ''}" placeholder="Plan Name" required>
                <input type="number" id="modify-bandwidthDown" value="${attrs.bandwidthDown || ''}" placeholder="Download Bandwidth (Mbps)" required>
                <input type="number" id="modify-bandwidthUp" value="${attrs.bandwidthUp || ''}" placeholder="Upload Bandwidth (Mbps)" required>
                <input type="number" id="modify-price" step="0.01" value="${attrs.price || ''}" placeholder="Price" required>
                <select id="modify-currency">
                    <option value="PLN" ${attrs.currency === 'PLN' ? 'selected' : ''}>PLN</option>
                    <option value="USD" ${attrs.currency === 'USD' ? 'selected' : ''}>USD</option>
                    <option value="EUR" ${attrs.currency === 'EUR' ? 'selected' : ''}>EUR</option>
                </select>
                <button type="submit" class="btn-primary">Modify Subscription</button>
            </form>
        `;
        document.getElementById('modal').style.display = 'block';
    } catch (error) {
        showError('Error loading subscription: ' + formatErrorMessage(error));
    }
}

/**
 * Submit modify subscription
 */
async function submitModifySubscription(event, subscriptionId) {
    event.preventDefault();
    
    const newPlan = {
        planName: document.getElementById('modify-planName').value,
        bandwidthDown: parseInt(document.getElementById('modify-bandwidthDown').value),
        bandwidthUp: parseInt(document.getElementById('modify-bandwidthUp').value),
        price: parseFloat(document.getElementById('modify-price').value),
        currency: document.getElementById('modify-currency').value
    };
    
    showLoading(true);
    try {
        const result = await modifySubscription(subscriptionId, newPlan);
        closeModal();
        await loadSubscriptions();
        showLoading(false);
        showSuccess('Subscription modified successfully!');
    } catch (error) {
        showLoading(false);
        showError('Error modifying subscription: ' + formatErrorMessage(error));
    }
}

// Store invoices data for filtering
let allInvoicesData = [];

/**
 * Load invoices
 */
async function loadInvoices() {
    const listEl = document.getElementById('invoices-list');
    listEl.innerHTML = '<p class="loading">Loading invoices...</p>';
    
    const invoices = await fetchInvoices();
    allInvoicesData = invoices; // Store for filtering
    
    displayInvoices(invoices);
}

/**
 * Display invoices
 */
function displayInvoices(invoices) {
    const listEl = document.getElementById('invoices-list');
    
    if (invoices.length === 0) {
        listEl.innerHTML = '<p class="empty">No invoices found</p>';
        return;
    }
    
    listEl.innerHTML = invoices.map(invoice => {
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = invoice.attributes || invoice;
        const customer = invoice.customer || {};
        const customerAttrs = customer.attributes || customer;
        const subscription = invoice.subscription || {};
        const subscriptionAttrs = subscription.attributes || subscription;
        const issueDate = attrs.issueDate ? new Date(attrs.issueDate).toLocaleDateString() : 'N/A';
        const dueDate = attrs.dueDate ? new Date(attrs.dueDate).toLocaleDateString() : 'N/A';
        const paidDate = attrs.paidDate ? new Date(attrs.paidDate).toLocaleDateString() : null;
        const isOverdue = attrs.status !== 'paid' && attrs.dueDate && new Date(attrs.dueDate) < new Date();
        
        return `
            <div class="card" data-invoice-id="${invoice.id}" data-status="${attrs.status || 'pending'}">
                <div class="card-header">
                    <h3>Invoice #${attrs.invoiceNumber || invoice.id}</h3>
                    <span class="badge badge-${attrs.status || 'pending'}">${attrs.status || 'pending'}</span>
                    ${isOverdue ? '<span class="badge" style="background: #e74c3c; color: white; margin-left: 5px;">Overdue</span>' : ''}
                </div>
                <div class="card-body">
                    <p><strong>Amount:</strong> ${attrs.amount || 0} ${attrs.currency || 'PLN'}</p>
                    <p><strong>Issue Date:</strong> ${issueDate}</p>
                    <p><strong>Due Date:</strong> ${dueDate}</p>
                    ${paidDate ? `<p><strong>Paid Date:</strong> ${paidDate}</p>` : ''}
                    <p><strong>Customer:</strong> ${customerAttrs.firstName || 'N/A'} ${customerAttrs.lastName || ''}</p>
                    <p><strong>Subscription:</strong> ${subscriptionAttrs.planName || 'N/A'}</p>
                </div>
                <div class="card-actions">
                    ${isAuthenticated() && attrs.status !== 'paid' ? `
                        <button class="btn-small" onclick="processPaymentForInvoice(${invoice.id})">Process Payment</button>
                    ` : ''}
                    <button class="btn-small" onclick="viewInvoiceDetails(${invoice.id})">View Details</button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Filter invoices
 */
function filterInvoices() {
    const searchTerm = (document.getElementById('invoice-search')?.value || '').toLowerCase();
    const statusFilter = document.getElementById('invoice-status-filter')?.value || '';
    
    let filtered = allInvoicesData;
    
    // Filter by status
    if (statusFilter) {
        filtered = filtered.filter(invoice => {
            const attrs = invoice.attributes || invoice;
            return attrs.status === statusFilter;
        });
    }
    
    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(invoice => {
            const attrs = invoice.attributes || invoice;
            const customer = invoice.customer || {};
            const customerAttrs = customer.attributes || customer;
            const searchable = [
                attrs.invoiceNumber || invoice.id.toString(),
                customerAttrs.firstName || '',
                customerAttrs.lastName || '',
                attrs.amount?.toString() || ''
            ].join(' ').toLowerCase();
            return searchable.includes(searchTerm);
        });
    }
    
    displayInvoices(filtered);
}

/**
 * View invoice details
 */
async function viewInvoiceDetails(invoiceId) {
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.invoices}/${invoiceId}`, { populate: '*' });
        const invoice = response.data;
        const attrs = invoice.attributes || invoice;
        const customer = invoice.customer || {};
        const customerAttrs = customer.attributes || customer;
        
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <h2>Invoice Details</h2>
            <div style="text-align: left; padding: 20px;">
                <p><strong>Invoice #:</strong> ${attrs.invoiceNumber || invoiceId}</p>
                <p><strong>Amount:</strong> ${attrs.amount || 0} ${attrs.currency || 'PLN'}</p>
                <p><strong>Status:</strong> ${attrs.status || 'pending'}</p>
                <p><strong>Issue Date:</strong> ${attrs.issueDate ? formatDate(attrs.issueDate) : 'N/A'}</p>
                <p><strong>Due Date:</strong> ${attrs.dueDate ? formatDate(attrs.dueDate) : 'N/A'}</p>
                ${attrs.paidDate ? `<p><strong>Paid Date:</strong> ${formatDate(attrs.paidDate)}</p>` : ''}
                <p><strong>Customer:</strong> ${customerAttrs.firstName || 'N/A'} ${customerAttrs.lastName || ''}</p>
                ${attrs.items ? `
                    <h3 style="margin-top: 20px;">Items:</h3>
                    <pre style="background: #f5f5f5; padding: 10px; border-radius: 4px; overflow-x: auto;">${JSON.stringify(attrs.items, null, 2)}</pre>
                ` : ''}
                ${attrs.notes ? `<p><strong>Notes:</strong> ${attrs.notes}</p>` : ''}
            </div>
        `;
        document.getElementById('modal').style.display = 'block';
    } catch (error) {
        showError('Error loading invoice: ' + formatErrorMessage(error));
    }
}

/**
 * Load support tickets
 */
async function loadSupportTickets() {
    const listEl = document.getElementById('support-tickets-list');
    listEl.innerHTML = '<p class="loading">Loading tickets...</p>';
    
    const tickets = await fetchSupportTickets();
    
    if (tickets.length === 0) {
        listEl.innerHTML = '<p class="empty">No support tickets found</p>';
        return;
    }
    
    listEl.innerHTML = tickets.map(ticket => {
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = ticket.attributes || ticket;
        const customer = ticket.customer || {};
        const customerAttrs = customer.attributes || customer;
        const createdAt = attrs.createdAt ? new Date(attrs.createdAt).toLocaleString() : 'N/A';
        const resolvedAt = attrs.resolvedAt ? new Date(attrs.resolvedAt).toLocaleString() : null;
        return `
            <div class="card">
                <div class="card-header">
                    <h3>${attrs.subject || `Ticket #${attrs.ticketNumber || ticket.id}`}</h3>
                    <span class="badge badge-${attrs.status || 'open'}">${attrs.status || 'open'}</span>
                </div>
                <div class="card-body">
                    <p><strong>Ticket #:</strong> ${attrs.ticketNumber || ticket.id}</p>
                    <p><strong>Priority:</strong> ${attrs.priority || 'medium'}</p>
                    <p><strong>Description:</strong> ${(attrs.description || '').substring(0, 100)}${attrs.description && attrs.description.length > 100 ? '...' : ''}</p>
                    <p><strong>Customer:</strong> ${customerAttrs.firstName || 'N/A'} ${customerAttrs.lastName || ''}</p>
                    <p><strong>Created:</strong> ${createdAt}</p>
                    ${resolvedAt ? `<p><strong>Resolved:</strong> ${resolvedAt}</p>` : ''}
                </div>
                <div class="card-actions">
                    <button class="btn-small" onclick="viewTicketDetails(${ticket.id})">View Details</button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Load MikroTik devices
 */
async function loadMikrotikDevices() {
    const listEl = document.getElementById('mikrotik-devices-list');
    if (!listEl) return;
    
    listEl.innerHTML = '<p class="loading">Loading MikroTik devices...</p>';
    
    const devices = await fetchMikrotikDevices();
    
    if (devices.length === 0) {
        listEl.innerHTML = '<p class="empty">No MikroTik devices found</p>';
        return;
    }
    
    listEl.innerHTML = devices.map(device => {
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = device.attributes || device;
        return `
            <div class="card">
                <div class="card-header">
                    <h3>${attrs.deviceName || `Device ${device.id}`}</h3>
                    <span class="badge badge-${attrs.deviceType?.toLowerCase() || 'unknown'}">${attrs.deviceType || 'Unknown'}</span>
                </div>
                <div class="card-body">
                    <p><strong>IP:</strong> ${attrs.ipAddress || 'N/A'}</p>
                    <p><strong>Model:</strong> ${attrs.model || 'N/A'}</p>
                    <p><strong>Firmware:</strong> ${attrs.firmwareVersion || 'N/A'}</p>
                    <p><strong>Location:</strong> ${attrs.location || 'N/A'}</p>
                    <p><strong>API Port:</strong> ${attrs.apiPort || 8728}</p>
                </div>
                <div class="card-actions">
                    ${isAuthenticated() ? `
                        <button class="btn-small" onclick="showMikrotikActions(${device.id})">Actions</button>
                        <button class="btn-small" onclick="showBridgeHosts(${device.id})">Bridge Hosts</button>
                        <button class="btn-small" onclick="showDHCPLeases(${device.id})">DHCP Leases</button>
                        <button class="btn-small btn-secondary" onclick="showMikrotikDeviceForm(${device.id})">Edit</button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Show MikroTik device form (add/edit)
 */
function showMikrotikDeviceForm(deviceId = null) {
    const modalBody = document.getElementById('modal-body');
    const isEdit = deviceId !== null;
    
    modalBody.innerHTML = `
        <h2>${isEdit ? 'Edit' : 'Add'} MikroTik Device</h2>
        <form id="mikrotik-device-form" onsubmit="submitMikrotikDeviceForm(event${deviceId ? `, ${deviceId}` : ''})">
            <input type="text" id="deviceName" placeholder="Device Name" required>
            <input type="text" id="ipAddress" placeholder="IP Address" required>
            <input type="text" id="username" placeholder="Username" required>
            <input type="password" id="password" placeholder="Password" required>
            <input type="number" id="apiPort" placeholder="API Port (default: 8728)" value="8728">
            <input type="number" id="httpsPort" placeholder="HTTPS Port (default: 443)" value="443">
            <select id="deviceType">
                <option value="">Select Device Type</option>
                <option value="Router">Router</option>
                <option value="Switch">Switch</option>
                <option value="Access Point">Access Point</option>
                <option value="CAP">CAP</option>
                <option value="CCR">CCR</option>
            </select>
            <input type="text" id="model" placeholder="Model">
            <input type="text" id="firmwareVersion" placeholder="Firmware Version">
            <input type="text" id="location" placeholder="Location">
            <input type="number" id="latitude" placeholder="Latitude" step="any">
            <input type="number" id="longitude" placeholder="Longitude" step="any">
            <button type="submit" class="btn-primary">${isEdit ? 'Update' : 'Create'} Device</button>
        </form>
    `;
    document.getElementById('modal').style.display = 'block';
    
    // If editing, load existing data
    if (isEdit) {
        loadMikrotikDeviceData(deviceId);
    }
}

/**
 * Load MikroTik device data for editing
 */
async function loadMikrotikDeviceData(deviceId) {
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.mikrotikDevices}/${deviceId}`, { populate: '*' });
        const device = response.data;
        const attrs = device.attributes || device;
        
        document.getElementById('deviceName').value = attrs.deviceName || '';
        document.getElementById('ipAddress').value = attrs.ipAddress || '';
        document.getElementById('username').value = attrs.username || '';
        // Password is not loaded for security reasons
        document.getElementById('apiPort').value = attrs.apiPort || 8728;
        document.getElementById('httpsPort').value = attrs.httpsPort || 443;
        document.getElementById('deviceType').value = attrs.deviceType || '';
        document.getElementById('model').value = attrs.model || '';
        document.getElementById('firmwareVersion').value = attrs.firmwareVersion || '';
        document.getElementById('location').value = attrs.location || '';
        document.getElementById('latitude').value = attrs.latitude || '';
        document.getElementById('longitude').value = attrs.longitude || '';
    } catch (error) {
        showError('Error loading device data: ' + formatErrorMessage(error));
    }
}

/**
 * Submit MikroTik device form
 */
async function submitMikrotikDeviceForm(event, deviceId = null) {
    event.preventDefault();
    
    const deviceData = {
        deviceName: document.getElementById('deviceName').value.trim(),
        ipAddress: document.getElementById('ipAddress').value.trim(),
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value,
        apiPort: parseInt(document.getElementById('apiPort').value) || 8728,
        httpsPort: parseInt(document.getElementById('httpsPort').value) || 443,
        deviceType: document.getElementById('deviceType').value || null,
        model: document.getElementById('model').value.trim() || null,
        firmwareVersion: document.getElementById('firmwareVersion').value.trim() || null,
        location: document.getElementById('location').value.trim() || null,
        latitude: document.getElementById('latitude').value ? parseFloat(document.getElementById('latitude').value) : null,
        longitude: document.getElementById('longitude').value ? parseFloat(document.getElementById('longitude').value) : null
    };
    
    // Clean up null/empty values
    Object.keys(deviceData).forEach(key => {
        if (deviceData[key] === null || deviceData[key] === '') {
            delete deviceData[key];
        }
    });
    
    showLoading(true);
    try {
        if (deviceId) {
            await updateMikrotikDevice(deviceId, deviceData);
            showSuccess('MikroTik device updated successfully!');
        } else {
            await createMikrotikDevice(deviceData);
            showSuccess('MikroTik device created successfully!');
        }
        closeModal();
        await loadMikrotikDevices();
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError('Error saving MikroTik device: ' + formatErrorMessage(error));
    }
}

/**
 * Show MikroTik device actions menu
 */
function showMikrotikActions(deviceId) {
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <h2>MikroTik Device Actions</h2>
        <div style="display: flex; flex-direction: column; gap: 10px;">
            <button class="btn-primary" onclick="showMikrotikPingForm(${deviceId})">Ping</button>
            <button class="btn-primary" onclick="showMikrotikArpPingForm(${deviceId})">ARP Ping</button>
            <button class="btn-primary" onclick="showRadiusConfigForm(${deviceId})">Generate Radius Config</button>
            <button class="btn-primary" onclick="showDHCPLeasePrint(${deviceId})">DHCP Lease Print</button>
            <button class="btn-secondary" onclick="showMikrotikDeviceForm(${deviceId})">Edit Device</button>
            <button class="btn-danger" onclick="deleteMikrotikDeviceConfirm(${deviceId})">Delete Device</button>
        </div>
    `;
    document.getElementById('modal').style.display = 'block';
}

/**
 * Confirm and delete MikroTik device
 */
async function deleteMikrotikDeviceConfirm(deviceId) {
    if (!confirm('Are you sure you want to delete this MikroTik device?')) {
        return;
    }
    
    showLoading(true);
    try {
        await deleteMikrotikDevice(deviceId);
        showSuccess('MikroTik device deleted successfully!');
        closeModal();
        await loadMikrotikDevices();
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError('Error deleting MikroTik device: ' + formatErrorMessage(error));
    }
}

/**
 * Show MikroTik ping form
 */
function showMikrotikPingForm(deviceId) {
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <h2>Ping from MikroTik Device</h2>
        <form id="ping-form" onsubmit="submitMikrotikPing(event, ${deviceId})">
            <input type="text" id="ping-target" placeholder="Target IP or Hostname" required>
            <input type="number" id="ping-count" placeholder="Count (default: 4)" value="4">
            <input type="number" id="ping-interval" placeholder="Interval in seconds (default: 1)" value="1" step="0.1">
            <input type="number" id="ping-size" placeholder="Packet size in bytes (default: 64)" value="64">
            <button type="submit" class="btn-primary">Ping</button>
        </form>
    `;
}

/**
 * Submit MikroTik ping
 */
async function submitMikrotikPing(event, deviceId) {
    event.preventDefault();
    
    const target = document.getElementById('ping-target').value;
    const count = parseInt(document.getElementById('ping-count').value) || 4;
    const interval = parseFloat(document.getElementById('ping-interval').value) || 1;
    const size = parseInt(document.getElementById('ping-size').value) || 64;
    
    showLoading(true);
    try {
        const result = await mikrotikPing(deviceId, target, { count, interval, size });
        closeModal();
        showLoading(false);
        showInfo('Ping Result:\n' + JSON.stringify(result.data, null, 2));
    } catch (error) {
        showLoading(false);
        showError('Error executing ping: ' + formatErrorMessage(error));
    }
}

/**
 * Show ARP ping form
 */
function showMikrotikArpPingForm(deviceId) {
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <h2>ARP Ping from MikroTik Device</h2>
        <form id="arp-ping-form" onsubmit="submitMikrotikArpPing(event, ${deviceId})">
            <input type="text" id="arp-target" placeholder="Target IP" required>
            <input type="text" id="arp-interface" placeholder="Interface (e.g., bridge)" required>
            <input type="number" id="arp-count" placeholder="Count (default: 3)" value="3">
            <button type="submit" class="btn-primary">ARP Ping</button>
        </form>
    `;
}

/**
 * Submit ARP ping
 */
async function submitMikrotikArpPing(event, deviceId) {
    event.preventDefault();
    
    const target = document.getElementById('arp-target').value;
    const interface = document.getElementById('arp-interface').value;
    const count = parseInt(document.getElementById('arp-count').value) || 3;
    
    showLoading(true);
    try {
        const result = await mikrotikArpPing(deviceId, target, { interface, count });
        closeModal();
        showLoading(false);
        showInfo('ARP Ping Result:\n' + JSON.stringify(result.data, null, 2));
    } catch (error) {
        showLoading(false);
        showError('Error executing ARP ping: ' + formatErrorMessage(error));
    }
}

/**
 * Show Radius config form
 */
function showRadiusConfigForm(deviceId) {
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <h2>Generate Radius Config</h2>
        <form id="radius-form" onsubmit="submitRadiusConfig(event, ${deviceId})">
            <input type="text" id="radius-username" placeholder="Username" required>
            <input type="password" id="radius-password" placeholder="Password" required>
            <label><input type="checkbox" id="radius-apply"> Apply config to device</label>
            <button type="submit" class="btn-primary">Generate Config</button>
        </form>
    `;
}

/**
 * Submit Radius config
 */
async function submitRadiusConfig(event, deviceId) {
    event.preventDefault();
    
    const userData = {
        username: document.getElementById('radius-username').value,
        password: document.getElementById('radius-password').value,
    };
    const applyConfig = document.getElementById('radius-apply').checked;
    
    showLoading(true);
    try {
        const result = await generateRadiusConfig(deviceId, userData, null, applyConfig);
        closeModal();
        showLoading(false);
        showInfo('Radius Config:\n' + JSON.stringify(result.data, null, 2));
    } catch (error) {
        showLoading(false);
        showError('Error generating Radius config: ' + formatErrorMessage(error));
    }
}

/**
 * List bridge hosts (UI wrapper)
 */
async function showBridgeHosts(deviceId) {
    showLoading(true);
    try {
        const result = await listBridgeHosts(deviceId);
        showLoading(false);
        showInfo('Bridge Hosts:\n' + JSON.stringify(result.data, null, 2));
    } catch (error) {
        showLoading(false);
        showError('Error listing bridge hosts: ' + formatErrorMessage(error));
    }
}

/**
 * List DHCP leases (UI wrapper)
 */
async function showDHCPLeases(deviceId) {
    showLoading(true);
    try {
        const result = await listDHCPLeases(deviceId);
        showLoading(false);
        showInfo('DHCP Leases:\n' + JSON.stringify(result.data, null, 2));
    } catch (error) {
        showLoading(false);
        showError('Error listing DHCP leases: ' + formatErrorMessage(error));
    }
}

/**
 * Execute DHCP lease print (UI wrapper)
 */
async function showDHCPLeasePrint(deviceId) {
    showLoading(true);
    try {
        const result = await executeDHCPLeasePrint(deviceId);
        showLoading(false);
        showInfo('DHCP Lease Print:\n' + JSON.stringify(result.data, null, 2));
    } catch (error) {
        showLoading(false);
        showError('Error executing DHCP lease print: ' + formatErrorMessage(error));
    }
}

/**
 * Process payment for invoice
 */
async function processPaymentForInvoice(invoiceId) {
    const amount = prompt('Enter payment amount:');
    if (!amount) return;
    
    const paymentData = {
        amount: parseFloat(amount),
        paymentMethod: 'manual',
        paymentDate: new Date().toISOString(),
    };
    
    showLoading(true);
    try {
        const result = await processPayment(invoiceId, paymentData);
        showSuccess('Payment processed successfully!');
        await loadInvoices();
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError('Error processing payment: ' + formatErrorMessage(error));
    }
}

/**
 * View ticket details
 */
async function viewTicketDetails(ticketId) {
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.supportTickets}/${ticketId}`, { populate: '*' });
        const ticket = response.data;
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = ticket.attributes || ticket;
        const customer = ticket.customer || {};
        const customerAttrs = customer.attributes || customer;
        
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <h2>Support Ticket Details</h2>
            <div style="text-align: left;">
                <p><strong>Ticket #:</strong> ${attrs.ticketNumber || ticketId}</p>
                <p><strong>Subject:</strong> ${attrs.subject || 'N/A'}</p>
                <p><strong>Priority:</strong> ${attrs.priority || 'medium'}</p>
                <p><strong>Status:</strong> ${attrs.status || 'open'}</p>
                <p><strong>Customer:</strong> ${customerAttrs.firstName || 'N/A'} ${customerAttrs.lastName || ''}</p>
                <p><strong>Description:</strong></p>
                <div style="background: #f5f5f5; padding: 10px; border-radius: 4px; margin: 10px 0;">
                    ${(attrs.description || '').replace(/\n/g, '<br>')}
                </div>
                <p><strong>Created:</strong> ${attrs.createdAt ? new Date(attrs.createdAt).toLocaleString() : 'N/A'}</p>
                ${attrs.resolvedAt ? `<p><strong>Resolved:</strong> ${new Date(attrs.resolvedAt).toLocaleString()}</p>` : ''}
            </div>
        `;
        document.getElementById('modal').style.display = 'block';
    } catch (error) {
        showError('Error loading ticket details: ' + formatErrorMessage(error));
    }
}

/**
 * Clear all sections
 */
function clearAllSections() {
    document.getElementById('customers-list').innerHTML = '<p class="empty">Please login to view data</p>';
    document.getElementById('devices-list').innerHTML = '<p class="empty">Please login to view data</p>';
    document.getElementById('subscriptions-list').innerHTML = '<p class="empty">Please login to view data</p>';
    document.getElementById('invoices-list').innerHTML = '<p class="empty">Please login to view data</p>';
    document.getElementById('support-tickets-list').innerHTML = '<p class="empty">Please login to view data</p>';
    if (document.getElementById('mikrotik-devices-list')) {
        document.getElementById('mikrotik-devices-list').innerHTML = '<p class="empty">Please login to view data</p>';
    }
    if (document.getElementById('tariffs-list')) {
        document.getElementById('tariffs-list').innerHTML = '<p class="empty">Please login to view data</p>';
    }
}

// ========== INTERNET TARIFFS FUNCTIONS ==========

// Store tariffs data for filtering
let allTariffsData = [];

/**
 * Load internet tariffs (subscription templates without customers)
 */
async function loadTariffs() {
    const listEl = document.getElementById('tariffs-list');
    if (!listEl) return;
    
    listEl.innerHTML = '<p class="loading">Loading tariffs...</p>';
    
    // Get all subscriptions - we'll use them as tariff templates
    // In a real system, you might want a separate "tariff" content type
    const subscriptions = await fetchSubscriptions();
    
    // Filter to show only subscriptions without customers (tariff templates)
    // Or show all as potential tariffs
    allTariffsData = subscriptions;
    
    displayTariffs(subscriptions);
}

/**
 * Display tariffs
 */
function displayTariffs(tariffs) {
    const listEl = document.getElementById('tariffs-list');
    if (!listEl) return;
    
    if (tariffs.length === 0) {
        listEl.innerHTML = '<p class="empty">No tariffs found. Create your first internet speed plan!</p>';
        return;
    }
    
    listEl.innerHTML = tariffs.map(tariff => {
        const attrs = tariff.attributes || tariff;
        const customer = tariff.customer || {};
        const customerAttrs = customer.attributes || customer;
        const hasCustomer = customer && customer.id;
        
        // Calculate speed in Mbps
        const downloadMbps = attrs.bandwidthDown || 0;
        const uploadMbps = attrs.bandwidthUp || 0;
        
        // Speed category
        let speedCategory = 'Basic';
        if (downloadMbps >= 1000) speedCategory = 'Ultra';
        else if (downloadMbps >= 500) speedCategory = 'Premium';
        else if (downloadMbps >= 100) speedCategory = 'Fast';
        else if (downloadMbps >= 50) speedCategory = 'Standard';
        
        return `
            <div class="card tariff-card" data-tariff-id="${tariff.id}" style="border-left: 4px solid ${hasCustomer ? '#95a5a6' : '#3498db'};">
                <div class="card-header">
                    <h3>${attrs.planName || `Tariff ${tariff.id}`}</h3>
                    <div style="display: flex; gap: 5px; align-items: center;">
                        <span class="badge" style="background: ${hasCustomer ? '#95a5a6' : '#3498db'};">
                            ${hasCustomer ? 'In Use' : 'Available'}
                        </span>
                        <span class="badge" style="background: #2ecc71;">
                            ${speedCategory}
                        </span>
                    </div>
                </div>
                <div class="card-body">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                        <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                            <div style="font-size: 32px; font-weight: bold; color: #3498db;">${downloadMbps}</div>
                            <div style="color: #7f8c8d; font-size: 12px;">DOWNLOAD Mbps</div>
                        </div>
                        <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 8px;">
                            <div style="font-size: 32px; font-weight: bold; color: #2ecc71;">${uploadMbps}</div>
                            <div style="color: #7f8c8d; font-size: 12px;">UPLOAD Mbps</div>
                        </div>
                    </div>
                    <p><strong>Price:</strong> <span style="font-size: 20px; font-weight: bold; color: #2c3e50;">${attrs.price || 0}</span> ${attrs.currency || 'PLN'}</p>
                    <p><strong>Billing Cycle:</strong> ${attrs.billingCycle || 'monthly'}</p>
                    ${hasCustomer ? `<p><strong>Customer:</strong> ${customerAttrs.firstName || ''} ${customerAttrs.lastName || ''}</p>` : '<p style="color: #2ecc71;"><strong>✓ Available as template</strong></p>'}
                </div>
                <div class="card-actions">
                    <button class="btn-small" onclick="editTariff(${tariff.id})">Edit</button>
                    ${!hasCustomer ? `<button class="btn-small" onclick="useTariffForSubscription(${tariff.id})">Use for Subscription</button>` : ''}
                    <button class="btn-small btn-danger" onclick="deleteTariff(${tariff.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Filter tariffs
 */
function filterTariffs() {
    const searchTerm = (document.getElementById('tariff-search')?.value || '').toLowerCase();
    
    let filtered = allTariffsData;
    
    if (searchTerm) {
        filtered = filtered.filter(tariff => {
            const attrs = tariff.attributes || tariff;
            const searchable = [
                attrs.planName || '',
                attrs.bandwidthDown?.toString() || '',
                attrs.bandwidthUp?.toString() || '',
                attrs.price?.toString() || '',
                tariff.id.toString()
            ].join(' ').toLowerCase();
            return searchable.includes(searchTerm);
        });
    }
    
    displayTariffs(filtered);
}

/**
 * Show tariff form
 */
function showTariffForm(tariffId = null) {
    const modalBody = document.getElementById('modal-body');
    const isEdit = tariffId !== null;
    
    modalBody.innerHTML = `
        <h2>${isEdit ? 'Edit' : 'Add'} Internet Tariff</h2>
        <form id="tariff-form" onsubmit="submitTariffForm(event${tariffId ? `, ${tariffId}` : ''})">
            <input type="text" id="tariff-planName" placeholder="Plan Name (e.g., '100/50 Mbps')" required>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">Download Speed (Mbps)</label>
                    <input type="number" id="tariff-bandwidthDown" placeholder="100" min="1" required>
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">Upload Speed (Mbps)</label>
                    <input type="number" id="tariff-bandwidthUp" placeholder="50" min="1" required>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">Price</label>
                    <input type="number" id="tariff-price" step="0.01" placeholder="99.99" min="0" required>
                </div>
                <div>
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">Currency</label>
                    <select id="tariff-currency">
                        <option value="PLN" selected>PLN</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                    </select>
                </div>
            </div>
            <label style="display: block; margin-bottom: 5px; font-weight: bold;">Billing Cycle</label>
            <select id="tariff-billingCycle" required>
                <option value="monthly" selected>Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
            </select>
            <div style="background: #e8f4f8; padding: 10px; border-radius: 4px; margin-top: 10px;">
                <small><strong>Note:</strong> This creates a tariff template. To assign it to a customer, create a subscription and select this tariff.</small>
            </div>
            <button type="submit" class="btn-primary">${isEdit ? 'Update' : 'Create'} Tariff</button>
        </form>
    `;
    document.getElementById('modal').style.display = 'block';
    
    if (isEdit) {
        loadTariffForEdit(tariffId);
    }
}

/**
 * Load tariff for editing
 */
async function loadTariffForEdit(tariffId) {
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.subscriptions}/${tariffId}`, { populate: '*' });
        const sub = response.data;
        const attrs = sub.attributes || sub;
        
        document.getElementById('tariff-planName').value = attrs.planName || '';
        document.getElementById('tariff-bandwidthDown').value = attrs.bandwidthDown || '';
        document.getElementById('tariff-bandwidthUp').value = attrs.bandwidthUp || '';
        document.getElementById('tariff-price').value = attrs.price || '';
        document.getElementById('tariff-currency').value = attrs.currency || 'PLN';
        document.getElementById('tariff-billingCycle').value = attrs.billingCycle || 'monthly';
    } catch (error) {
        showError('Error loading tariff: ' + formatErrorMessage(error));
    }
}

/**
 * Submit tariff form
 */
async function submitTariffForm(event, tariffId = null) {
    event.preventDefault();
    
    const tariffData = {
        planName: document.getElementById('tariff-planName').value.trim(),
        bandwidthDown: parseInt(document.getElementById('tariff-bandwidthDown').value),
        bandwidthUp: parseInt(document.getElementById('tariff-bandwidthUp').value),
        price: parseFloat(document.getElementById('tariff-price').value),
        currency: document.getElementById('tariff-currency').value,
        billingCycle: document.getElementById('tariff-billingCycle').value,
        startDate: new Date().toISOString().split('T')[0], // Required field
        // Note: customer is NOT included for tariffs (templates)
        // Tariffs are subscriptions without customer assignment
    };
    
    // Validation
    const errors = validateRequired(tariffData, ['planName', 'bandwidthDown', 'bandwidthUp', 'price']);
    if (errors.length > 0) {
        showError(errors.join(', '));
        return;
    }
    
    if (tariffData.bandwidthDown < 1 || tariffData.bandwidthUp < 1) {
        showError('Speed must be at least 1 Mbps');
        return;
    }
    
    showLoading(true);
    try {
        // Clean data: remove null/undefined values and ensure proper types
        // IMPORTANT: Do NOT include any relation fields (customer, devices, invoices)
        // Tariffs are subscription templates without customer assignment
        const cleanData = {
            planName: tariffData.planName,
            bandwidthDown: tariffData.bandwidthDown,
            bandwidthUp: tariffData.bandwidthUp,
            price: tariffData.price,
            currency: tariffData.currency || 'PLN',
            billingCycle: tariffData.billingCycle || 'monthly',
            startDate: tariffData.startDate,
            // Explicitly exclude relation fields: customer, devices, invoices
            // Also exclude any fields that might cause issues
        };
        
        // Check if tariffId is valid (not null, not undefined, not 'null' string)
        // Convert to string if it's a number
        const id = tariffId ? String(tariffId) : null;
        
        // Generate subscriptionId for new subscriptions (tariffs) - MUST be before cleanup
        // Format: TAR-{timestamp}-{random}
        if (!id || id === 'null' || id === 'undefined' || id === '') {
            const timestamp = Date.now();
            const random = Math.random().toString(36).substring(2, 8).toUpperCase();
            cleanData.subscriptionId = `TAR-${timestamp}-${random}`;
            console.log('Generated subscriptionId:', cleanData.subscriptionId);
        }
        
        // Remove any undefined or null values (but keep subscriptionId)
        Object.keys(cleanData).forEach(key => {
            if (key !== 'subscriptionId' && (cleanData[key] === undefined || cleanData[key] === null)) {
                delete cleanData[key];
            }
        });
        
        console.log('Submitting tariff:', { id, cleanData, tariffData });
        console.log('Clean data keys:', Object.keys(cleanData));
        console.log('Clean data values:', Object.values(cleanData));
        
        if (id && id !== 'null' && id !== 'undefined' && id !== '' && !isNaN(id)) {
            // Ensure ID is a valid string for update
            await updateSubscription(id, cleanData);
            showSuccess('Tariff updated successfully!');
        } else {
            // For create, make sure we don't send any null relation fields
            // Tariffs are templates without customer assignment
            await createSubscription(cleanData);
            showSuccess('Tariff created successfully!');
        }
        closeModal();
        await loadTariffs();
        showLoading(false);
    } catch (error) {
        showLoading(false);
        console.error('Tariff save error:', error);
        showError('Error saving tariff: ' + formatErrorMessage(error));
    }
}

/**
 * Edit tariff
 */
function editTariff(id) {
    showTariffForm(id);
}

/**
 * Delete tariff
 */
function deleteTariff(id) {
    confirmAction('Are you sure you want to delete this tariff? This action cannot be undone.', () => {
        showLoading(true);
        deleteSubscription(id)
            .then(() => {
                loadTariffs();
                showLoading(false);
                showSuccess('Tariff deleted successfully!');
            })
            .catch(error => {
                showLoading(false);
                showError('Error deleting tariff: ' + formatErrorMessage(error));
            });
    });
}

/**
 * Use tariff for new subscription
 */
function useTariffForSubscription(tariffId) {
    // Load tariff data and pre-fill subscription form
    apiGet(`${CONFIG.ENDPOINTS.subscriptions}/${tariffId}`, { populate: '*' })
        .then(response => {
            const tariff = response.data;
            const attrs = tariff.attributes || tariff;
            
            // Show subscription form with pre-filled tariff data
            showSubscriptionForm(null, {
                planName: attrs.planName,
                bandwidthDown: attrs.bandwidthDown,
                bandwidthUp: attrs.bandwidthUp,
                price: attrs.price,
                currency: attrs.currency,
                billingCycle: attrs.billingCycle
            });
        })
        .catch(error => {
            showError('Error loading tariff: ' + formatErrorMessage(error));
        });
}

/**
 * Show customer form
 */
function showCustomerForm() {
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <h2>Add Customer</h2>
        <form id="customer-form" onsubmit="submitCustomerForm(event)">
            <input type="text" id="customerId" placeholder="Customer ID" required>
            <input type="text" id="firstName" placeholder="First Name" required>
            <input type="text" id="lastName" placeholder="Last Name" required>
            <input type="email" id="email" placeholder="Email" required>
            <input type="tel" id="phone" placeholder="Phone">
            <input type="text" id="city" placeholder="City">
            <select id="accountStatus" required>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="cancelled">Cancelled</option>
            </select>
            <button type="submit" class="btn-primary">Create Customer</button>
        </form>
    `;
    document.getElementById('modal').style.display = 'block';
}

/**
 * Submit customer form
 */
async function submitCustomerForm(event) {
    event.preventDefault();
    
    const customerData = {
        customerId: document.getElementById('customerId').value.trim(),
        firstName: document.getElementById('firstName').value.trim(),
        lastName: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        city: document.getElementById('city').value.trim(),
        accountStatus: document.getElementById('accountStatus').value,
        registrationDate: new Date().toISOString(),
    };
    
    // Validation
    const errors = validateRequired(customerData, ['customerId', 'firstName', 'lastName', 'email']);
    if (errors.length > 0) {
        showError(errors.join(', '));
        return;
    }
    
    if (!validateEmail(customerData.email)) {
        showError('Invalid email address');
        return;
    }
    
    showLoading(true);
    try {
        await createCustomer(customerData);
        closeModal();
        await loadCustomers();
        showLoading(false);
        showSuccess('Customer created successfully!');
    } catch (error) {
        showLoading(false);
        showError('Error creating customer: ' + formatErrorMessage(error));
    }
}

/**
 * Close modal
 */
function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

/**
 * Check device status
 */
async function checkDeviceStatus(deviceId) {
    showLoading(true);
    try {
        const status = await getDeviceStatus(deviceId);
        showInfo('Device Status: ' + JSON.stringify(status.data, null, 2));
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError('Error checking device status: ' + formatErrorMessage(error));
    }
}

/**
 * Check device bandwidth
 */
async function checkDeviceBandwidth(deviceId) {
    showLoading(true);
    try {
        const bandwidth = await getDeviceBandwidth(deviceId);
        showInfo('Device Bandwidth: ' + JSON.stringify(bandwidth.data, null, 2));
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError('Error checking device bandwidth: ' + formatErrorMessage(error));
    }
}

/**
 * Check device health
 */
async function checkDeviceHealth(deviceId) {
    showLoading(true);
    try {
        const health = await getDeviceHealth(deviceId);
        showInfo('Device Health: ' + JSON.stringify(health.data, null, 2));
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError('Error checking device health: ' + formatErrorMessage(error));
    }
}

// ========== DEVICE FUNCTIONS ==========

/**
 * Show device form
 */
function showDeviceForm(deviceId = null) {
    const modalBody = document.getElementById('modal-body');
    const isEdit = deviceId !== null;
    
    // Fetch customers and subscriptions for dropdowns
    Promise.all([fetchCustomers(), fetchSubscriptions()]).then(([customers, subscriptions]) => {
        modalBody.innerHTML = `
            <h2>${isEdit ? 'Edit' : 'Add'} Device</h2>
            <form id="device-form" onsubmit="submitDeviceForm(event${deviceId ? `, ${deviceId}` : ''})">
                <input type="text" id="deviceId" placeholder="Device ID">
                <input type="text" id="hostname" placeholder="Hostname">
                <select id="deviceType" required>
                    <option value="">Select Device Type</option>
                    <option value="PC">PC</option>
                    <option value="Router">Router</option>
                    <option value="Dekoder">Dekoder</option>
                    <option value="GPON">GPON</option>
                    <option value="Switch">Switch</option>
                    <option value="Access Point">Access Point</option>
                    <option value="Other">Other</option>
                </select>
                <input type="text" id="macAddress" placeholder="MAC Address">
                <input type="text" id="ipAddress" placeholder="IP Address">
                <input type="text" id="ipv6Address" placeholder="IPv6 Address">
                <input type="text" id="location" placeholder="Location">
                <input type="date" id="installationDate" placeholder="Installation Date">
                <select id="status">
                    <option value="unknown">Unknown</option>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="maintenance">Maintenance</option>
                </select>
                <select id="customer">
                    <option value="">Select Customer</option>
                    ${customers.map(c => {
                        const attrs = c.attributes || c;
                        return `<option value="${c.id}">${attrs.firstName || ''} ${attrs.lastName || ''}</option>`;
                    }).join('')}
                </select>
                <select id="subscription">
                    <option value="">Select Subscription</option>
                    ${subscriptions.map(s => {
                        const attrs = s.attributes || s;
                        return `<option value="${s.id}">${attrs.planName || s.id}</option>`;
                    }).join('')}
                </select>
                <button type="submit" class="btn-primary">${isEdit ? 'Update' : 'Create'} Device</button>
            </form>
        `;
        document.getElementById('modal').style.display = 'block';
        
        // If editing, load device data
        if (isEdit) {
            loadDeviceForEdit(deviceId);
        }
    });
}

/**
 * Load device data for editing
 */
async function loadDeviceForEdit(deviceId) {
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.devices}/${deviceId}`, { populate: '*' });
        const device = response.data;
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = device.attributes || device;
        const customer = device.customer || {};
        const subscription = device.subscription || {};
        
        document.getElementById('deviceId').value = attrs.deviceId || '';
        document.getElementById('hostname').value = attrs.hostname || '';
        document.getElementById('deviceType').value = attrs.deviceType || '';
        document.getElementById('macAddress').value = attrs.macAddress || '';
        document.getElementById('ipAddress').value = attrs.ipAddress || '';
        document.getElementById('ipv6Address').value = attrs.ipv6Address || '';
        document.getElementById('location').value = attrs.location || '';
        document.getElementById('installationDate').value = attrs.installationDate ? attrs.installationDate.split('T')[0] : '';
        document.getElementById('status').value = attrs.status || 'unknown';
        document.getElementById('customer').value = customer.id || '';
        document.getElementById('subscription').value = subscription.id || '';
    } catch (error) {
        showError('Error loading device: ' + formatErrorMessage(error));
    }
}

/**
 * Submit device form
 */
async function submitDeviceForm(event, deviceId = null) {
    event.preventDefault();
    
    const deviceData = {
        deviceId: document.getElementById('deviceId').value,
        hostname: document.getElementById('hostname').value,
        deviceType: document.getElementById('deviceType').value,
        macAddress: document.getElementById('macAddress').value,
        ipAddress: document.getElementById('ipAddress').value,
        ipv6Address: document.getElementById('ipv6Address').value,
        location: document.getElementById('location').value,
        installationDate: document.getElementById('installationDate').value,
        status: document.getElementById('status').value,
    };
    
    const customerId = document.getElementById('customer').value;
    const subscriptionId = document.getElementById('subscription').value;
    
    if (customerId) deviceData.customer = customerId;
    if (subscriptionId) deviceData.subscription = subscriptionId;
    
    showLoading(true);
    try {
        if (deviceId && deviceId !== null && deviceId !== 'null' && deviceId !== undefined) {
            await updateDevice(deviceId, deviceData);
        } else {
            await createDevice(deviceData);
        }
        closeModal();
        await loadDevices();
        showLoading(false);
        showSuccess(`Device ${deviceId ? 'updated' : 'created'} successfully!`);
    } catch (error) {
        showLoading(false);
        showError('Error saving device: ' + formatErrorMessage(error));
    }
}

/**
 * Edit device
 */
function editDevice(id) {
    showDeviceForm(id);
}

/**
 * Delete device
 */
function deleteDeviceById(id) {
    if (confirm('Are you sure you want to delete this device?')) {
        showLoading(true);
        deleteDevice(id)
            .then(() => {
                loadDevices();
                showLoading(false);
            })
            .catch(error => {
                showLoading(false);
                showError('Error deleting device: ' + formatErrorMessage(error));
            });
    }
}

// ========== SUBSCRIPTION FUNCTIONS ==========

/**
 * Show subscription form
 */
async function showSubscriptionForm(subscriptionId = null, tariffData = null) {
    const modalBody = document.getElementById('modal-body');
    const isEdit = subscriptionId !== null;
    
    const [customers, tariffs] = await Promise.all([fetchCustomers(), fetchSubscriptions()]);
    
    modalBody.innerHTML = `
        <h2>${isEdit ? 'Edit' : 'Add'} Subscription</h2>
        <form id="subscription-form" onsubmit="submitSubscriptionForm(event${subscriptionId ? `, ${subscriptionId}` : ''})">
            ${!isEdit ? `
                <div style="background: #e8f4f8; padding: 10px; border-radius: 4px; margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: bold;">Select Internet Tariff (Optional)</label>
                    <select id="tariff-select" onchange="applyTariffToForm()" style="width: 100%; padding: 8px;">
                        <option value="">-- Create custom plan --</option>
                        ${tariffs.map(t => {
                            const attrs = t.attributes || t;
                            const customer = t.customer || {};
                            // Show only tariffs without customers or allow all
                            if (!customer.id || tariffData) {
                                return `<option value="${t.id}" data-plan="${attrs.planName}" data-down="${attrs.bandwidthDown}" data-up="${attrs.bandwidthUp}" data-price="${attrs.price}" data-currency="${attrs.currency}" data-cycle="${attrs.billingCycle}">
                                    ${attrs.planName} - ${attrs.bandwidthDown}/${attrs.bandwidthUp} Mbps - ${attrs.price} ${attrs.currency}
                                </option>`;
                            }
                            return '';
                        }).filter(Boolean).join('')}
                    </select>
                    <small style="color: #7f8c8d;">Select a tariff to auto-fill plan details</small>
                </div>
            ` : ''}
            <input type="text" id="planName" placeholder="Plan Name" required>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <input type="number" id="bandwidthDown" placeholder="Download Bandwidth (Mbps)" required>
                <input type="number" id="bandwidthUp" placeholder="Upload Bandwidth (Mbps)" required>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <input type="number" id="price" step="0.01" placeholder="Price" required>
                <select id="currency">
                    <option value="PLN">PLN</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                </select>
            </div>
            <select id="billingCycle" required>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
            </select>
            <input type="date" id="startDate" required>
            <input type="date" id="endDate">
            <input type="date" id="renewalDate">
            <select id="customer" required>
                <option value="">Select Customer</option>
                ${customers.map(c => {
                    const attrs = c.attributes || c;
                    return `<option value="${c.id}">${attrs.firstName || ''} ${attrs.lastName || ''}</option>`;
                }).join('')}
            </select>
            <button type="submit" class="btn-primary">${isEdit ? 'Update' : 'Create'} Subscription</button>
        </form>
    `;
    document.getElementById('modal').style.display = 'block';
    
    // Pre-fill from tariff data if provided
    if (tariffData) {
        document.getElementById('planName').value = tariffData.planName || '';
        document.getElementById('bandwidthDown').value = tariffData.bandwidthDown || '';
        document.getElementById('bandwidthUp').value = tariffData.bandwidthUp || '';
        document.getElementById('price').value = tariffData.price || '';
        document.getElementById('currency').value = tariffData.currency || 'PLN';
        document.getElementById('billingCycle').value = tariffData.billingCycle || 'monthly';
    }
    
    if (isEdit) {
        loadSubscriptionForEdit(subscriptionId);
    }
}

/**
 * Apply selected tariff to form
 */
function applyTariffToForm() {
    const select = document.getElementById('tariff-select');
    if (!select) return;
    
    const selectedOption = select.options[select.selectedIndex];
    
    if (selectedOption.value) {
        document.getElementById('planName').value = selectedOption.dataset.plan || '';
        document.getElementById('bandwidthDown').value = selectedOption.dataset.down || '';
        document.getElementById('bandwidthUp').value = selectedOption.dataset.up || '';
        document.getElementById('price').value = selectedOption.dataset.price || '';
        document.getElementById('currency').value = selectedOption.dataset.currency || 'PLN';
        document.getElementById('billingCycle').value = selectedOption.dataset.cycle || 'monthly';
    }
}

/**
 * Load subscription for editing
 */
async function loadSubscriptionForEdit(subscriptionId) {
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.subscriptions}/${subscriptionId}`, { populate: '*' });
        const sub = response.data;
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = sub.attributes || sub;
        const customer = sub.customer || {};
        
        document.getElementById('planName').value = attrs.planName || '';
        document.getElementById('bandwidthDown').value = attrs.bandwidthDown || '';
        document.getElementById('bandwidthUp').value = attrs.bandwidthUp || '';
        document.getElementById('price').value = attrs.price || '';
        document.getElementById('currency').value = attrs.currency || 'PLN';
        document.getElementById('billingCycle').value = attrs.billingCycle || 'monthly';
        document.getElementById('startDate').value = attrs.startDate ? attrs.startDate.split('T')[0] : '';
        document.getElementById('endDate').value = attrs.endDate ? attrs.endDate.split('T')[0] : '';
        document.getElementById('renewalDate').value = attrs.renewalDate ? attrs.renewalDate.split('T')[0] : '';
        document.getElementById('customer').value = customer.id || '';
    } catch (error) {
        showError('Error loading subscription: ' + formatErrorMessage(error));
    }
}

/**
 * Submit subscription form
 */
async function submitSubscriptionForm(event, subscriptionId = null) {
    event.preventDefault();
    
    const subscriptionData = {
        planName: document.getElementById('planName').value,
        bandwidthDown: parseInt(document.getElementById('bandwidthDown').value),
        bandwidthUp: parseInt(document.getElementById('bandwidthUp').value),
        price: parseFloat(document.getElementById('price').value),
        currency: document.getElementById('currency').value,
        billingCycle: document.getElementById('billingCycle').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value || null,
        renewalDate: document.getElementById('renewalDate').value || null,
        customer: document.getElementById('customer').value,
    };
    
    showLoading(true);
    try {
        if (subscriptionId && subscriptionId !== null && subscriptionId !== 'null' && subscriptionId !== undefined) {
            await updateSubscription(subscriptionId, subscriptionData);
        } else {
            await createSubscription(subscriptionData);
        }
        closeModal();
        await loadSubscriptions();
        showLoading(false);
        showSuccess(`Subscription ${subscriptionId ? 'updated' : 'created'} successfully!`);
    } catch (error) {
        showLoading(false);
        showError('Error saving subscription: ' + formatErrorMessage(error));
    }
}

/**
 * Edit subscription
 */
function editSubscription(id) {
    showSubscriptionForm(id);
}

/**
 * Activate subscription
 */
async function activateSubscriptionById(id) {
    confirmAction('Are you sure you want to activate this subscription?', async () => {
        showLoading(true);
        try {
            const result = await activateSubscription(id);
            await loadSubscriptions();
            showLoading(false);
            if (result.data?.success) {
                showSuccess('Subscription activated successfully!');
            } else {
                showWarning('Subscription activation completed with warnings. Check details.');
            }
        } catch (error) {
            showLoading(false);
            showError('Error activating subscription: ' + formatErrorMessage(error));
        }
    });
}

/**
 * Deactivate subscription
 */
async function deactivateSubscriptionById(id) {
    confirmAction('Are you sure you want to deactivate this subscription?', async () => {
        showLoading(true);
        try {
            const result = await deactivateSubscription(id);
            await loadSubscriptions();
            showLoading(false);
            if (result.data?.success) {
                showSuccess('Subscription deactivated successfully!');
            } else {
                showWarning('Subscription deactivation completed with warnings. Check details.');
            }
        } catch (error) {
            showLoading(false);
            showError('Error deactivating subscription: ' + formatErrorMessage(error));
        }
    });
}

// ========== INVOICE FUNCTIONS ==========

/**
 * Show invoice form (generate)
 */
function showInvoiceForm() {
    const modalBody = document.getElementById('modal-body');
    
    Promise.all([fetchSubscriptions()]).then(([subscriptions]) => {
        modalBody.innerHTML = `
            <h2>Generate Invoice</h2>
            <form id="invoice-form" onsubmit="submitInvoiceForm(event)">
                <select id="subscriptionId" required>
                    <option value="">Select Subscription</option>
                    ${subscriptions.map(s => {
                        const attrs = s.attributes || s;
                        return `<option value="${s.id}">${attrs.planName || s.id} - ${attrs.price || 0} ${attrs.currency || 'PLN'}</option>`;
                    }).join('')}
                </select>
                <textarea id="options" placeholder="Options (JSON, optional)">{"notes": ""}</textarea>
                <button type="submit" class="btn-primary">Generate Invoice</button>
            </form>
        `;
        document.getElementById('modal').style.display = 'block';
    });
}

/**
 * Submit invoice form
 */
async function submitInvoiceForm(event) {
    event.preventDefault();
    
    const subscriptionId = document.getElementById('subscriptionId').value;
    let options = {};
    
    try {
        const optionsText = document.getElementById('options').value;
        if (optionsText) {
            options = JSON.parse(optionsText);
        }
    } catch (e) {
        showError('Invalid JSON in options field');
        return;
    }
    
    showLoading(true);
    try {
        const result = await generateInvoice(subscriptionId, options);
        closeModal();
        await loadInvoices();
        showLoading(false);
        showSuccess('Invoice generated successfully!');
    } catch (error) {
        showLoading(false);
        showError('Error generating invoice: ' + formatErrorMessage(error));
    }
}

// ========== SUPPORT TICKET FUNCTIONS ==========

/**
 * Show ticket form
 */
function showTicketForm() {
    const modalBody = document.getElementById('modal-body');
    
    fetchCustomers().then(customers => {
        modalBody.innerHTML = `
            <h2>Create Support Ticket</h2>
            <form id="ticket-form" onsubmit="submitTicketForm(event)">
                <input type="text" id="ticketNumber" placeholder="Ticket Number" required>
                <input type="text" id="subject" placeholder="Subject" required>
                <textarea id="description" placeholder="Description" required rows="5"></textarea>
                <select id="priority" required>
                    <option value="low">Low</option>
                    <option value="medium" selected>Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
                <select id="customer" required>
                    <option value="">Select Customer</option>
                    ${customers.map(c => {
                        const attrs = c.attributes || c;
                        return `<option value="${c.id}">${attrs.firstName || ''} ${attrs.lastName || ''}</option>`;
                    }).join('')}
                </select>
                <button type="submit" class="btn-primary">Create Ticket</button>
            </form>
        `;
        document.getElementById('modal').style.display = 'block';
    });
}

/**
 * Submit ticket form
 */
async function submitTicketForm(event) {
    event.preventDefault();
    
    const ticketData = {
        ticketNumber: document.getElementById('ticketNumber').value,
        subject: document.getElementById('subject').value,
        description: document.getElementById('description').value,
        priority: document.getElementById('priority').value,
        customer: document.getElementById('customer').value,
    };
    
    showLoading(true);
    try {
        await createSupportTicket(ticketData);
        closeModal();
        await loadSupportTickets();
        showLoading(false);
        showSuccess('Support ticket created successfully!');
    } catch (error) {
        showLoading(false);
        showError('Error creating ticket: ' + formatErrorMessage(error));
    }
}

// ========== CUSTOMER FUNCTIONS ==========

/**
 * Edit customer
 */
async function editCustomer(id) {
    const modalBody = document.getElementById('modal-body');
    
    try {
        const response = await apiGet(`${CONFIG.ENDPOINTS.customers}/${id}`, { populate: '*' });
        const customer = response.data;
        // Support both Strapi v4 (with attributes) and v5 (without attributes)
        const attrs = customer.attributes || customer;
        
        modalBody.innerHTML = `
            <h2>Edit Customer</h2>
            <form id="customer-edit-form" onsubmit="submitCustomerEditForm(event, ${id})">
                <input type="text" id="customerId" value="${attrs.customerId || ''}" required>
                <input type="text" id="firstName" value="${attrs.firstName || ''}" required>
                <input type="text" id="lastName" value="${attrs.lastName || ''}" required>
                <input type="email" id="email" value="${attrs.email || ''}" required>
                <input type="tel" id="phone" value="${attrs.phone || ''}">
                <input type="text" id="city" value="${attrs.city || ''}">
                <input type="text" id="address" value="${attrs.address || ''}">
                <input type="text" id="postalCode" value="${attrs.postalCode || ''}">
                <select id="accountStatus" required>
                    <option value="pending" ${attrs.accountStatus === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="active" ${attrs.accountStatus === 'active' ? 'selected' : ''}>Active</option>
                    <option value="suspended" ${attrs.accountStatus === 'suspended' ? 'selected' : ''}>Suspended</option>
                    <option value="cancelled" ${attrs.accountStatus === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
                <input type="date" id="registrationDate" value="${attrs.registrationDate ? attrs.registrationDate.split('T')[0] : ''}">
                <button type="submit" class="btn-primary">Update Customer</button>
            </form>
        `;
        document.getElementById('modal').style.display = 'block';
    } catch (error) {
        showError('Error loading customer: ' + formatErrorMessage(error));
    }
}

/**
 * Submit customer edit form
 */
async function submitCustomerEditForm(event, id) {
    event.preventDefault();
    
    const customerData = {
        customerId: document.getElementById('customerId').value,
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        city: document.getElementById('city').value,
        address: document.getElementById('address').value,
        postalCode: document.getElementById('postalCode').value,
        accountStatus: document.getElementById('accountStatus').value,
        registrationDate: document.getElementById('registrationDate').value,
    };
    
    showLoading(true);
    try {
        await updateCustomer(id, customerData);
        closeModal();
        await loadCustomers();
        showLoading(false);
        showSuccess('Customer updated successfully!');
    } catch (error) {
        showLoading(false);
        showError('Error updating customer: ' + formatErrorMessage(error));
    }
}

/**
 * Delete customer
 */
function deleteCustomerById(id) { 
    confirmAction('Are you sure you want to delete this customer? This action cannot be undone.', () => {
        showLoading(true);
        deleteCustomer(id)
            .then(() => {
                loadCustomers();
                showLoading(false);
                showSuccess('Customer deleted successfully!');
            })
            .catch(error => {
                showLoading(false);
                showError('Error deleting customer: ' + formatErrorMessage(error));
            });
    });
}

/**
 * Initialize app
 */
function initApp() {
    initAuth();
    
    // Load initial data if authenticated
    if (isAuthenticated()) {
        loadAllData();
    } else {
        clearAllSections();
    }
    
    // Close modal when clicking outside
    window.onclick = function(event) {
        const modal = document.getElementById('modal');
        if (event.target === modal) {
            closeModal();
        }
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initApp);

