# Frontend Testing Checklist

## Date: 2026-01-04

## Services Status
- [ ] Backend (Strapi) - HTTP 204/200
- [ ] Frontend (Next.js) - HTTP 200
- [ ] Both services running

## Critical Pages to Test (Previously Broken)

### 1. Devices New Page
**URL:** `http://10.0.222.219:3000/pl/devices/new`
- [ ] Page loads (not 404)
- [ ] Form displays correctly
- [ ] All fields visible
- [ ] Form validation works
- [ ] Can submit form
- [ ] Redirects after creation

### 2. Invoices New Page
**URL:** `http://10.0.222.219:3000/pl/invoices/new`
- [ ] Page loads (not 404)
- [ ] Form displays correctly
- [ ] All fields visible
- [ ] Customer dropdown works
- [ ] Subscription dropdown works
- [ ] Form validation works
- [ ] Can submit form
- [ ] Redirects after creation

## Locale Prefix Tests

### 3. Devices List
**URL:** `http://10.0.222.219:3000/pl/devices`
- [ ] Page loads
- [ ] Customer column visible in table
- [ ] Customer names/links display correctly
- [ ] "New Device" button works → `/pl/devices/new`
- [ ] View links work → `/pl/devices/[id]`
- [ ] Edit links work → `/pl/devices/[id]/edit`
- [ ] All URLs include `/pl/` prefix

### 4. Subscriptions List
**URL:** `http://10.0.222.219:3000/pl/subscriptions`
- [ ] Page loads
- [ ] Table displays correctly
- [ ] "New Subscription" button works → `/pl/subscriptions/new`
- [ ] View links work → `/pl/subscriptions/[id]`
- [ ] All URLs include `/pl/` prefix

### 5. Invoices List
**URL:** `http://10.0.222.219:3000/pl/invoices`
- [ ] Page loads
- [ ] Table displays correctly
- [ ] "New Invoice" button works → `/pl/invoices/new`
- [ ] View links work → `/pl/invoices/[id]`
- [ ] All URLs include `/pl/` prefix

### 6. Tickets List
**URL:** `http://10.0.222.219:3000/pl/tickets`
- [ ] Page loads
- [ ] Table displays correctly
- [ ] "New Ticket" button works → `/pl/tickets/new`
- [ ] View links work → `/pl/tickets/[id]`
- [ ] All URLs include `/pl/` prefix

### 7. Tickets New
**URL:** `http://10.0.222.219:3000/pl/tickets/new`
- [ ] Page loads
- [ ] Form displays correctly
- [ ] Customer dropdown displays customers
- [ ] Customer names show correctly (not "LastName, undefined")
- [ ] Form validation works
- [ ] Can submit form

## Navigation Tests

### 8. Dashboard
**URL:** `http://10.0.222.219:3000/pl`
- [ ] Page loads
- [ ] Stat cards display
- [ ] Stat values are numbers
- [ ] Quick action links work with locale prefix
- [ ] Stat card links work with locale prefix

### 9. Customers
**URL:** `http://10.0.222.219:3000/pl/customers`
- [ ] Page loads
- [ ] Customer names display correctly
- [ ] "New Customer" link works
- [ ] Customer detail links work
- [ ] Edit links work

## Browser Console Checks

Open Developer Tools (F12):
- [ ] No JavaScript errors (red text)
- [ ] No 404 errors for API calls
- [ ] No CORS errors
- [ ] All API calls return 200/201/204
- [ ] Network tab shows successful requests

## Test Results

### Passed Tests
- [ ] List tests that passed

### Failed Tests
- [ ] List tests that failed

### Issues Found
1. [ ] Issue description
2. [ ] Issue description

## Notes
- Test date: ___________
- Tester: ___________
- Browser: ___________
- Additional notes: ___________








