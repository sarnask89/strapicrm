# Complete Service Restart and Testing Guide

## Overview
This guide provides step-by-step instructions for restarting all services, testing the frontend, debugging issues, and comparing functionality to LMS (LAN Management System).

## Part 1: Restart Services

### Step 1.1: Restart Strapi Backend

**On VM (10.0.222.219):**
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
pkill -f 'strapi develop' || true
sleep 2
lsof -ti:1337 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &
```

**Verify Backend:**
```bash
# Wait 30 seconds, then check
sleep 30
curl -s http://localhost:1337/_health
# Should return HTTP 204 or 200
```

**Check Logs:**
```bash
tail -50 /tmp/strapi-crm.log
```

### Step 1.2: Restart Next.js Frontend

**On VM:**
```bash
cd ~/strapi-crm/snms-frontend/snms-cmr
pkill -f 'vite\|next' || true
sleep 2
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run dev > /tmp/strapi-frontend.log 2>&1 &
```

**Verify Frontend:**
```bash
# Wait 30-60 seconds for Next.js to compile
sleep 60
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
# Should return HTTP 200
```

**Check Logs:**
```bash
tail -50 /tmp/strapi-frontend.log
```

## Part 2: Comprehensive Frontend Testing

### Testing Checklist

Open browser: `http://10.0.222.219:3000/pl`

#### 2.1 Dashboard (/pl)
- [ ] Page loads without errors
- [ ] Stat cards display (Customers, Devices, Subscriptions, Invoices, Tickets)
- [ ] Stat values are numbers (not NaN)
- [ ] Quick action links work:
  - [ ] "New Customer" → `/pl/customers/new`
  - [ ] "New Device" → `/pl/devices/new`
  - [ ] "New Subscription" → `/pl/subscriptions/new`
  - [ ] "New Ticket" → `/pl/tickets/new`
- [ ] Stat card links work:
  - [ ] Customers card → `/pl/customers`
  - [ ] Devices card → `/pl/devices`
  - [ ] Subscriptions card → `/pl/subscriptions`
  - [ ] Invoices card → `/pl/invoices`
  - [ ] Tickets card → `/pl/tickets`

#### 2.2 Customers List (/pl/customers)
- [ ] Page loads
- [ ] Table displays customers
- [ ] Customer names display correctly (firstName + lastName)
- [ ] "New Customer" button/link works → `/pl/customers/new`
- [ ] Customer rows are clickable → `/pl/customers/[id]`
- [ ] Edit links work → `/pl/customers/[id]/edit`
- [ ] Pagination works (if more than 20 customers)
- [ ] No console errors
- [ ] All URLs include `/pl/` locale prefix

#### 2.3 New Customer (/pl/customers/new)
- [ ] Page loads (not 404)
- [ ] Form displays all fields
- [ ] Form validation works
- [ ] Submit creates customer
- [ ] Redirects to customer detail after creation
- [ ] Error messages display correctly

#### 2.4 Customer Detail (/pl/customers/[id])
- [ ] Page loads
- [ ] Customer data displays correctly
- [ ] Related devices show (if any)
- [ ] Edit button works
- [ ] Back button works
- [ ] No console errors

#### 2.5 Devices List (/pl/devices)
- [ ] Page loads
- [ ] Table displays devices
- [ ] **Customer column is visible** (was missing before)
- [ ] Customer names/links work in customer column
- [ ] "New Device" button/link works → `/pl/devices/new`
- [ ] View links work → `/pl/devices/[id]`
- [ ] Edit links work → `/pl/devices/[id]/edit`
- [ ] Pagination works
- [ ] All URLs include `/pl/` locale prefix
- [ ] No console errors

#### 2.6 New Device (/pl/devices/new)
- [ ] Page loads (was showing 404/error before)
- [ ] Form displays all fields
- [ ] Form validation works
- [ ] Submit creates device
- [ ] Redirects after creation
- [ ] **Critical**: Should NOT try to load device with ID "new"

#### 2.7 Subscriptions List (/pl/subscriptions)
- [ ] Page loads
- [ ] Table displays subscriptions
- [ ] "New Subscription" button/link works → `/pl/subscriptions/new`
- [ ] View links work → `/pl/subscriptions/[id]`
- [ ] All URLs include `/pl/` locale prefix
- [ ] No console errors

#### 2.8 New Subscription (/pl/subscriptions/new)
- [ ] Page loads
- [ ] Form displays all fields
- [ ] Form validation works
- [ ] Submit creates subscription
- [ ] Redirects after creation

#### 2.9 Invoices List (/pl/invoices)
- [ ] Page loads
- [ ] Table displays invoices
- [ ] "New Invoice" button/link works → `/pl/invoices/new`
- [ ] View links work → `/pl/invoices/[id]`
- [ ] All URLs include `/pl/` locale prefix
- [ ] No console errors

#### 2.10 New Invoice (/pl/invoices/new)
- [ ] Page loads (was showing 404 before)
- [ ] Form displays all fields
- [ ] Form validation works
- [ ] Submit creates invoice
- [ ] Redirects after creation

#### 2.11 Tickets List (/pl/tickets)
- [ ] Page loads
- [ ] Table displays tickets
- [ ] "New Ticket" button/link works → `/pl/tickets/new`
- [ ] View links work → `/pl/tickets/[id]`
- [ ] All URLs include `/pl/` locale prefix
- [ ] No console errors

#### 2.12 New Ticket (/pl/tickets/new)
- [ ] Page loads
- [ ] Form displays all fields
- [ ] Customer dropdown displays customers
- [ ] **Customer names display correctly** (not "LastName, undefined")
- [ ] Form validation works
- [ ] Submit creates ticket
- [ ] Redirects after creation

#### 2.13 MikroTik (/pl/mikrotik)
- [ ] Page loads
- [ ] Device list displays
- [ ] Actions work
- [ ] No console errors

### Browser Console Checks

Open Developer Tools (F12) and check:
- [ ] No JavaScript errors (red text)
- [ ] No 404 errors for API calls
- [ ] No CORS errors
- [ ] All API calls return 200/201/204 (not 400/500)
- [ ] Network tab shows successful requests

## Part 3: Known Issues to Verify Fixed

### Issue 1: Customer Column in Devices Table ✅ FIXED
- **Status**: Code fixed (locale prefixes added)
- **Test**: Verify customer column is visible and shows customer names/links

### Issue 2: Devices/New Routing ❌ NEEDS VERIFICATION
- **Status**: Code says file exists, but routing may not work
- **Test**: Visit `/pl/devices/new` - should show form, not error
- **Fix if needed**: Check `[id]/page.tsx` doesn't catch "new" as ID

### Issue 3: Invoices/New Routing ❌ NEEDS VERIFICATION  
- **Status**: File exists but was returning 404
- **Test**: Visit `/pl/invoices/new` - should show form, not 404
- **Fix if needed**: Verify file exists and Next.js routing

### Issue 4: Customer Names in Tickets/New ⚠️ PARTIALLY FIXED
- **Status**: Code says fixed, but needs verification
- **Test**: Visit `/pl/tickets/new` - customer dropdown should show "FirstName LastName" not "LastName, undefined"
- **Fix if needed**: Update customer name formatting

### Issue 5: Locale Prefixes ✅ FIXED
- **Status**: All files updated with `useLocale()` hook
- **Test**: All internal links should include `/pl/` prefix
- **Verify**: No 404 errors due to missing locale prefix

## Part 4: Comparison to LMS (LAN Management System)

### LMS Features (Reference)
LMS is a comprehensive ISP management system with 155 database tables covering:

#### Customer Management
- Customer records with contacts, addresses
- Customer groups and divisions
- Customer history and notes

#### Network Infrastructure  
- Network devices (routers, switches)
- Network nodes (customer connections)
- IP network management
- VLAN assignments
- Network links and connections

#### Financial/Billing
- Invoices and invoice templates
- Payments and cash registers
- Tariffs (service plans)
- Customer assignments (tariff assignments)
- Receipts and liabilities
- Promotions

#### Helpdesk (RT Integration)
- Support tickets
- Ticket categories and queues
- Ticket messages and attachments
- Ticket resolution tracking

#### Advanced Features
- VoIP account management
- DNS/DHCP service management
- Document and file management
- System event logging
- User management and permissions

### Current System Comparison

#### ✅ Implemented Features
- [x] Customer management (basic)
- [x] Device management (basic)
- [x] Subscription management
- [x] Invoice management (basic)
- [x] Support tickets (basic)
- [x] MikroTik device integration
- [x] Tariffs management

#### ⚠️ Partially Implemented
- [ ] Customer management (missing: groups, divisions, history)
- [ ] Network infrastructure (missing: network nodes, VLANs, links)
- [ ] Financial (missing: payments, cash registers, receipts, liabilities)
- [ ] Helpdesk (missing: categories, queues, advanced tracking)
- [ ] Advanced features (missing: VoIP, DNS/DHCP, documents, logging)

#### ❌ Missing Features
- Customer groups and divisions
- Network node management
- IP network management (IPAM)
- VLAN management
- Payment processing
- Cash register management
- Receipt generation
- Liability tracking
- Promotion management
- VoIP account management
- DNS/DHCP management
- Document/file management
- Advanced event logging
- User permission management

### Priority Comparisons

#### High Priority (Core CRM Functions)
1. **Customer Management** - Current system has basic customer records. LMS has groups, divisions, history.
2. **Financial/Billing** - Current system has invoices. LMS has payments, cash registers, receipts, liabilities.
3. **Helpdesk** - Current system has basic tickets. LMS has categories, queues, advanced tracking.

#### Medium Priority (Network Management)
1. **Network Infrastructure** - Current system has devices. LMS has nodes, networks, VLANs, links.
2. **IP Management** - LMS has IPAM. Current system lacks this.

#### Low Priority (Advanced Features)
1. **VoIP** - LMS has VoIP. Current system lacks this.
2. **DNS/DHCP** - LMS has DNS/DHCP. Current system lacks this.
3. **Documents** - LMS has document management. Current system lacks this.

## Part 5: Debugging Steps

### If Services Won't Start

1. **Check Node.js version:**
   ```bash
   node --version  # Should be v20.x.x
   ```

2. **Check port availability:**
   ```bash
   lsof -i:1337  # Backend
   lsof -i:3000  # Frontend
   ```

3. **Check logs:**
   ```bash
   tail -100 /tmp/strapi-crm.log
   tail -100 /tmp/strapi-frontend.log
   ```

4. **Check dependencies:**
   ```bash
   cd ~/strapi-crm && npm install
   cd ~/strapi-crm/snms-frontend/snms-cmr && npm install
   ```

### If Frontend Shows Errors

1. **Check browser console** (F12) for JavaScript errors
2. **Check network tab** for failed API calls
3. **Verify API endpoints:**
   ```bash
   curl http://10.0.222.219:1337/api/customers
   curl http://10.0.222.219:1337/api/devices
   ```
4. **Clear Next.js cache:**
   ```bash
   cd ~/strapi-crm/snms-frontend/snms-cmr
   rm -rf .next
   npm run dev
   ```

### If Routes Return 404

1. **Check file exists:**
   ```bash
   ls -la ~/strapi-crm/snms-frontend/snms-cmr/src/app/[locale]/devices/new/page.tsx
   ls -la ~/strapi-crm/snms-frontend/snms-cmr/src/app/[locale]/invoices/new/page.tsx
   ```

2. **Check Next.js routing:**
   - Static routes (`new/`) should have priority over dynamic (`[id]/`)
   - Verify file exports default component
   - Clear `.next` cache and restart

3. **Check locale prefix:**
   - All links should include `/${locale}/`
   - Verify `useLocale()` hook is used

## Part 6: Testing Report Template

After testing, document results:

```markdown
# Testing Report - [Date]

## Services Status
- Strapi Backend: ✅ Running / ❌ Failed
- Next.js Frontend: ✅ Running / ❌ Failed

## Pages Tested
- Dashboard: ✅ / ❌ / ⚠️
- Customers List: ✅ / ❌ / ⚠️
- Customers New: ✅ / ❌ / ⚠️
- Devices List: ✅ / ❌ / ⚠️
- Devices New: ✅ / ❌ / ⚠️
- [... etc]

## Issues Found
1. [Issue description]
2. [Issue description]

## Comparison to LMS
- [Feature comparison notes]
```

## Next Steps

1. Execute service restart commands on VM
2. Wait for services to start (30-60 seconds)
3. Run through testing checklist
4. Document all issues found
5. Fix critical issues first (404s, errors)
6. Compare functionality to LMS requirements
7. Create prioritized feature gap list








