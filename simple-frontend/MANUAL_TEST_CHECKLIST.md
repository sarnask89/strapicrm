# Manual Test Checklist - Every Function

**Date**: 2025-12-30  
**Instructions**: Test each function manually and check ✅ or ❌

## Authentication Functions

- [ ] **handleLogin()** - Login button
  - [ ] Valid credentials → Should login and show user info
  - [ ] Invalid credentials → Should show error
  - [ ] Empty fields → Should show validation error

- [ ] **handleLogout()** - Logout button
  - [ ] Should clear token and user data
  - [ ] Should show login form
  - [ ] Should clear all sections

- [ ] **isAuthenticated()** - Check auth state
  - [ ] Returns true when logged in
  - [ ] Returns false when logged out

- [ ] **getCurrentUser()** - Get current user
  - [ ] Returns user object when logged in
  - [ ] Returns null when logged out

## Navigation Functions

- [ ] **showSection()** - Tab buttons (7 tabs)
  - [ ] Customers tab → Shows customers section
  - [ ] Devices tab → Shows devices section
  - [ ] Subscriptions tab → Shows subscriptions section
  - [ ] Invoices tab → Shows invoices section
  - [ ] Support Tickets tab → Shows tickets section
  - [ ] MikroTik Devices tab → Shows MikroTik devices section
  - [ ] Internet Tariffs tab → Shows tariffs section
  - [ ] Active tab highlighting works
  - [ ] Data loads when switching tabs

- [ ] **loadSectionData()** - Loads data for active section
  - [ ] Loads customers when customers section active
  - [ ] Loads devices when devices section active
  - [ ] Loads subscriptions when subscriptions section active
  - [ ] Loads invoices when invoices section active
  - [ ] Loads tickets when tickets section active
  - [ ] Loads MikroTik devices when MikroTik section active
  - [ ] Loads tariffs when tariffs section active

## Customer Functions

- [ ] **loadCustomers()** - Load customer list
  - [ ] Shows loading state
  - [ ] Displays customers correctly
  - [ ] Shows "No customers" when empty
  - [ ] Handles API errors

- [ ] **showCustomerForm()** - Add Customer button
  - [ ] Opens modal with form
  - [ ] All fields present
  - [ ] Form validation works

- [ ] **submitCustomerForm()** - Submit customer form
  - [ ] Valid data → Creates customer successfully
  - [ ] Invalid email → Shows error
  - [ ] Missing required fields → Shows validation error
  - [ ] Shows success notification
  - [ ] Reloads customer list

- [ ] **editCustomer(id)** - Edit button on customer card
  - [ ] Opens modal with pre-filled form
  - [ ] Loads customer data correctly
  - [ ] Updates customer on submit

- [ ] **submitCustomerEditForm(event, id)** - Submit edit form
  - [ ] Updates customer successfully
  - [ ] Shows success notification
  - [ ] Reloads customer list

- [ ] **deleteCustomerById(id)** - Delete button
  - [ ] Shows confirmation dialog
  - [ ] Deletes customer on confirm
  - [ ] Cancels on cancel
  - [ ] Shows success notification

- [ ] **filterCustomers()** - Search and filter
  - [ ] Search by name works
  - [ ] Search by email works
  - [ ] Filter by status works
  - [ ] Combined search + filter works

- [ ] **viewCustomerBalance(customerId)** - Balance button
  - [ ] Shows outstanding balance
  - [ ] Displays invoice list
  - [ ] Handles errors

- [ ] **displayCustomerStats(customers)** - Statistics
  - [ ] Shows active count
  - [ ] Shows pending count
  - [ ] Shows suspended count
  - [ ] Shows cancelled count
  - [ ] Shows debt count and total

## Device Functions

- [ ] **loadDevices()** - Load device list
  - [ ] Shows loading state
  - [ ] Displays devices correctly
  - [ ] Shows "No devices" when empty

- [ ] **showDeviceForm(deviceId)** - Add/Edit Device
  - [ ] Opens modal with form
  - [ ] All fields present
  - [ ] Pre-fills data when editing

- [ ] **submitDeviceForm(event, deviceId)** - Submit device form
  - [ ] Creates device when deviceId is null
  - [ ] Updates device when deviceId provided
  - [ ] Validates required fields
  - [ ] Shows success notification

- [ ] **editDevice(id)** - Edit button
  - [ ] Opens edit form
  - [ ] Loads device data

- [ ] **deleteDeviceById(id)** - Delete button
  - [ ] Shows confirmation
  - [ ] Deletes device
  - [ ] Shows success notification

- [ ] **checkDeviceStatus(deviceId)** - Status button
  - [ ] Calls API correctly
  - [ ] Shows status information
  - [ ] Handles errors

- [ ] **checkDeviceBandwidth(deviceId)** - Bandwidth button
  - [ ] Calls API correctly
  - [ ] Shows bandwidth data
  - [ ] Handles errors

- [ ] **checkDeviceHealth(deviceId)** - Health button
  - [ ] Calls API correctly
  - [ ] Shows health data
  - [ ] Handles errors

## Subscription Functions

- [ ] **loadSubscriptions()** - Load subscription list
  - [ ] Shows loading state
  - [ ] Displays subscriptions correctly
  - [ ] Shows "No subscriptions" when empty

- [ ] **showSubscriptionForm(subscriptionId, tariffData)** - Add/Edit Subscription
  - [ ] Opens modal with form
  - [ ] Shows tariff selector when creating
  - [ ] Pre-fills from tariff when selected
  - [ ] Pre-fills data when editing

- [ ] **submitSubscriptionForm(event, subscriptionId)** - Submit subscription form
  - [ ] Creates subscription when subscriptionId is null
  - [ ] Updates subscription when subscriptionId provided
  - [ ] Validates required fields
  - [ ] Shows success notification

- [ ] **editSubscription(id)** - Edit button
  - [ ] Opens edit form
  - [ ] Loads subscription data

- [ ] **activateSubscriptionById(id)** - Activate button
  - [ ] Shows confirmation
  - [ ] Calls API
  - [ ] Shows success/warning notification
  - [ ] Reloads subscriptions

- [ ] **deactivateSubscriptionById(id)** - Deactivate button
  - [ ] Shows confirmation
  - [ ] Calls API
  - [ ] Shows success/warning notification
  - [ ] Reloads subscriptions

- [ ] **showModifySubscriptionForm(subscriptionId)** - Modify button
  - [ ] Opens modify form
  - [ ] Loads subscription data
  - [ ] Submits modification

- [ ] **submitModifySubscription(event, subscriptionId)** - Submit modify
  - [ ] Calls modify API
  - [ ] Shows success notification
  - [ ] Reloads subscriptions

- [ ] **filterSubscriptions()** - Search subscriptions
  - [ ] Search by plan name works
  - [ ] Search by customer name works

- [ ] **applyTariffToForm()** - Tariff selector change
  - [ ] Auto-fills form fields
  - [ ] Updates all relevant fields

## Invoice Functions

- [ ] **loadInvoices()** - Load invoice list
  - [ ] Shows loading state
  - [ ] Displays invoices correctly
  - [ ] Shows "No invoices" when empty

- [ ] **showInvoiceForm()** - Generate Invoice button
  - [ ] Opens modal with form
  - [ ] Shows subscription selector
  - [ ] Options field for JSON

- [ ] **submitInvoiceForm(event)** - Submit invoice form
  - [ ] Validates JSON in options
  - [ ] Generates invoice
  - [ ] Shows success notification
  - [ ] Reloads invoices

- [ ] **processPaymentForInvoice(invoiceId)** - Process Payment button
  - [ ] Prompts for amount
  - [ ] Processes payment
  - [ ] Shows success notification
  - [ ] Reloads invoices

- [ ] **viewInvoiceDetails(invoiceId)** - View Details button
  - [ ] Shows invoice details modal
  - [ ] Displays all invoice information
  - [ ] Shows items if available

- [ ] **filterInvoices()** - Search and filter
  - [ ] Search by invoice number works
  - [ ] Filter by status works
  - [ ] Combined search + filter works

## Support Ticket Functions

- [ ] **loadSupportTickets()** - Load ticket list
  - [ ] Shows loading state
  - [ ] Displays tickets correctly
  - [ ] Shows "No tickets" when empty

- [ ] **showTicketForm()** - Create Ticket button
  - [ ] Opens modal with form
  - [ ] All fields present
  - [ ] Customer selector works

- [ ] **submitTicketForm(event)** - Submit ticket form
  - [ ] Validates required fields
  - [ ] Creates ticket
  - [ ] Shows success notification
  - [ ] Reloads tickets

- [ ] **viewTicketDetails(ticketId)** - View Details button
  - [ ] Shows ticket details modal
  - [ ] Displays all ticket information
  - [ ] Formats description correctly

## MikroTik Device Functions

- [ ] **loadMikrotikDevices()** - Load MikroTik devices
  - [ ] Shows loading state
  - [ ] Displays devices correctly
  - [ ] Shows "No devices" when empty

- [ ] **showMikrotikActions(deviceId)** - Actions button
  - [ ] Opens actions menu
  - [ ] Shows all action buttons

- [ ] **showMikrotikPingForm(deviceId)** - Ping button
  - [ ] Opens ping form
  - [ ] All fields present

- [ ] **submitMikrotikPing(event, deviceId)** - Submit ping
  - [ ] Validates target field
  - [ ] Calls API
  - [ ] Shows ping results

- [ ] **showMikrotikArpPingForm(deviceId)** - ARP Ping button
  - [ ] Opens ARP ping form
  - [ ] All fields present

- [ ] **submitMikrotikArpPing(event, deviceId)** - Submit ARP ping
  - [ ] Validates fields
  - [ ] Calls API
  - [ ] Shows results

- [ ] **showRadiusConfigForm(deviceId)** - Generate Radius Config button
  - [ ] Opens form
  - [ ] All fields present

- [ ] **submitRadiusConfig(event, deviceId)** - Submit Radius config
  - [ ] Validates fields
  - [ ] Calls API
  - [ ] Shows config

- [ ] **showBridgeHosts(deviceId)** - Bridge Hosts button
  - [ ] Calls API
  - [ ] Shows bridge hosts list

- [ ] **showDHCPLeases(deviceId)** - DHCP Leases button
  - [ ] Calls API
  - [ ] Shows DHCP leases list

- [ ] **showDHCPLeasePrint(deviceId)** - DHCP Lease Print button
  - [ ] Calls API
  - [ ] Shows lease print results

## Internet Tariff Functions

- [ ] **loadTariffs()** - Load tariff list
  - [ ] Shows loading state
  - [ ] Displays tariffs correctly
  - [ ] Shows speed categories
  - [ ] Shows availability status

- [ ] **showTariffForm(tariffId)** - Add/Edit Tariff
  - [ ] Opens modal with form
  - [ ] All fields present
  - [ ] Pre-fills data when editing

- [ ] **submitTariffForm(event, tariffId)** - Submit tariff form
  - [ ] Creates tariff when tariffId is null ✅ FIXED
  - [ ] Updates tariff when tariffId provided
  - [ ] Validates required fields
  - [ ] Validates speed (min 1 Mbps)
  - [ ] Shows success notification

- [ ] **editTariff(id)** - Edit button
  - [ ] Opens edit form
  - [ ] Loads tariff data

- [ ] **deleteTariff(id)** - Delete button
  - [ ] Shows confirmation
  - [ ] Deletes tariff
  - [ ] Shows success notification

- [ ] **useTariffForSubscription(tariffId)** - Use for Subscription button
  - [ ] Loads tariff data
  - [ ] Opens subscription form
  - [ ] Pre-fills form with tariff data

- [ ] **filterTariffs()** - Search tariffs
  - [ ] Search by plan name works
  - [ ] Search by speed works
  - [ ] Search by price works

## Utility Functions

- [ ] **showNotification(message, type)** - Base notification
  - [ ] Shows notification
  - [ ] Auto-removes after 5 seconds
  - [ ] Different colors for types

- [ ] **showSuccess(message)** - Success notification
  - [ ] Green color
  - [ ] Shows message

- [ ] **showError(message)** - Error notification
  - [ ] Red color
  - [ ] Shows message

- [ ] **showWarning(message)** - Warning notification
  - [ ] Orange color
  - [ ] Shows message

- [ ] **showInfo(message)** - Info notification
  - [ ] Blue color
  - [ ] Shows message

- [ ] **confirmAction(message, callback)** - Confirmation dialog
  - [ ] Shows confirmation
  - [ ] Executes callback on confirm
  - [ ] Does nothing on cancel

- [ ] **formatErrorMessage(error)** - Error formatting
  - [ ] Handles string errors
  - [ ] Handles object errors
  - [ ] Handles nested errors
  - [ ] Handles array errors

- [ ] **formatDate(dateString)** - Date formatting
  - [ ] Formats valid dates
  - [ ] Returns 'N/A' for invalid dates

- [ ] **formatCurrency(amount, currency)** - Currency formatting
  - [ ] Formats numbers correctly
  - [ ] Adds currency symbol

## API Functions

- [ ] **getAuthHeaders()** - Get auth headers
  - [ ] Includes Content-Type
  - [ ] Includes Authorization when logged in
  - [ ] Excludes Authorization when logged out

- [ ] **apiRequest(endpoint, options)** - Base API request
  - [ ] Makes request correctly
  - [ ] Handles errors
  - [ ] Returns data

- [ ] **apiGet(endpoint, params)** - GET request
  - [ ] Adds query parameters
  - [ ] Returns data

- [ ] **apiPost(endpoint, data)** - POST request
  - [ ] Sends JSON data
  - [ ] Returns response

- [ ] **apiPut(endpoint, data)** - PUT request
  - [ ] Sends JSON data
  - [ ] Returns response

- [ ] **apiDelete(endpoint)** - DELETE request
  - [ ] Sends DELETE request
  - [ ] Returns response

## Test Results Summary

**Total Functions to Test**: ~80  
**Tested**: 0  
**Passed**: 0  
**Failed**: 0  
**Fixed Issues**: 1 (tariffId null error)

## Known Issues Fixed

1. ✅ **Tariff Form - subscriptionId null error**
   - Fixed: Changed parameter passing from `${tariffId || 'null'}` to conditional `${tariffId ? `, ${tariffId}` : ''}`
   - Fixed: Added null checks in submitTariffForm, submitDeviceForm, submitSubscriptionForm

## Instructions

1. Open frontend in browser: http://10.0.222.219:8000
2. Open browser console (F12)
3. Run: `runFrontendTests()` for automated tests
4. Manually test each function from this checklist
5. Mark ✅ for pass, ❌ for fail
6. Document any errors found

