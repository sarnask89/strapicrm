# Strapi API Test and Debug Report - VM

**Date**: 2025-12-23  
**VM**: 10.0.222.219  
**Path**: ~/strapi-crm  
**Status**: ⚠️ Routes exist but returning 404

## Summary

### ✅ What's Working
- Strapi process is running (PID: 188320)
- Strapi is listening on port 1337
- Route files exist (12 route files found)
- Content type schemas exist (9 content types)

### ❌ Issues Found
- All API endpoints return 404 Not Found
- `/api/customers` → 404
- `/api/devices` → 404
- `/api/invoices` → 404
- `/api/subscriptions` → 404
- `/api/support-tickets` → 404
- `/api/remote-commands` → 404
- `/api/mikrotik-devices` → 404
- Custom routes also return 404

## Root Cause Analysis

The 404 errors indicate that **content types are not registered in the Strapi database**. 

In Strapi, routes are only registered when:
1. ✅ Route files exist (confirmed - 12 files found)
2. ✅ Content type schemas exist (confirmed - 9 schemas found)
3. ❌ Content types are registered in the database (MISSING)

## Solution

Content types need to be **imported or created** in Strapi. Options:

### Option 1: Import via Admin Panel (Recommended)
1. Access admin panel: http://10.0.222.219:1337/admin
2. Go to: **Settings → Import & Export**
3. Import from: `strapi-export/` folder if available

### Option 2: Create Content Types Manually
1. Access admin panel: http://10.0.222.219:1337/admin
2. Go to: **Content-Type Builder**
3. Create each content type manually (time-consuming)

### Option 3: Use Strapi CLI Import
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
npm run strapi import -- -f strapi-export/
```

## Route Files Found

```
src/api/customer/routes/customer.js
src/api/customer/routes/ (no custom routes)
src/api/device/routes/device.js
src/api/device/routes/custom-device.js
src/api/invoice/routes/invoice.js
src/api/invoice/routes/custom-invoice.js
src/api/subscription/routes/subscription.js
src/api/subscription/routes/custom-subscription.js
src/api/support-ticket/routes/support-ticket.js
src/api/remote-command/routes/remote-command.js
src/api/remote-command/routes/custom-remote-command.js
src/api/mikrotik-device/routes/mikrotik-device.js
src/api/mikrotik-device/routes/custom-mikrotik-device.js
```

## Content Type Schemas Found

1. ✅ customer
2. ✅ device
3. ✅ invoice
4. ✅ klienci (duplicate?)
5. ✅ mikrotik-device
6. ✅ mtdev (duplicate?)
7. ✅ remote-command
8. ✅ subscription
9. ✅ support-ticket

## Next Steps

1. **Import content types** via admin panel or CLI
2. **Restart Strapi** after import (if needed)
3. **Re-run test script** to verify endpoints
4. **Check permissions** in admin panel after import

## Test Commands

```bash
# Test after import
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/devices
curl http://localhost:1337/api/devices/1/status
```

## Test Script Location

The test script is available at:
- `~/strapi-crm/TEST_API_SIMPLE.sh`
- Run with: `bash TEST_API_SIMPLE.sh`

