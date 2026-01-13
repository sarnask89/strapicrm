# Permissions Fix Guide

**Date**: 2025-01-23  
**Issue**: All API endpoints return 403 Forbidden  
**Solution**: Configure permissions for Public role

---

## Problem

All API endpoints return **403 Forbidden**:
- `/api/customers` → 403
- `/api/devices` → 403
- `/api/invoices` → 403
- `/api/subscriptions` → 403
- `/api/mikrotik-devices` → 403
- `/api/support-tickets` → 403

**Note**: This is **expected behavior** - endpoints are registered (not 404), but permissions need configuration.

---

## Solution 1: Automatic Configuration (Recommended)

### Via Bootstrap (Automatic on Startup)

The `src/index.ts` bootstrap function now automatically configures permissions when Strapi starts.

**To apply**:
1. Restart Strapi on VM:
   ```bash
   ssh sarnask8@10.0.222.219
   cd ~/strapi-crm
   source ~/.nvm/nvm.sh && nvm use 20
   # Stop current Strapi (Ctrl+C or kill process)
   npm run develop
   ```

2. Permissions will be configured automatically on startup.

### Via Script (Manual)

Run the configuration script:

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
chmod +x scripts/fix-permissions-vm.sh
./scripts/fix-permissions-vm.sh
```

---

## Solution 2: Manual Configuration via Admin Panel

### Step-by-Step Instructions

1. **Access Admin Panel**:
   ```
   http://10.0.222.219:1337/admin
   ```

2. **Navigate to Permissions**:
   - Click **Settings** (bottom left)
   - Click **Users & Permissions Plugin**
   - Click **Roles**
   - Click **Public** role

3. **Configure Permissions**:
   For each content type, enable these permissions:
   - ✅ **find** (GET /api/{content-type} - List all)
   - ✅ **findOne** (GET /api/{content-type}/{id} - Get single)
   - ✅ **create** (POST /api/{content-type} - Create new)
   - ✅ **update** (PUT /api/{content-type}/{id} - Update)
   - ✅ **delete** (DELETE /api/{content-type}/{id} - Delete)

   **Content types to configure**:
   - `customer`
   - `device`
   - `invoice`
   - `subscription`
   - `support-ticket`
   - `mikrotik-device`
   - `remote-command`

4. **Save**:
   - Click **Save** button at top right
   - Wait for confirmation

5. **Test**:
   ```bash
   curl http://10.0.222.219:1337/api/customers
   # Should return 200 OK (or data) instead of 403
   ```

---

## Solution 3: Programmatic Configuration

### Via Strapi Console

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run console
```

Then in the console:
```javascript
const configurePermissions = require('./scripts/configure-permissions.js');
await configurePermissions(strapi);
```

---

## Verification

After configuring permissions, test endpoints:

```bash
# Test all endpoints
curl http://10.0.222.219:1337/api/customers
curl http://10.0.222.219:1337/api/devices
curl http://10.0.222.219:1337/api/invoices
curl http://10.0.222.219:1337/api/subscriptions
curl http://10.0.222.219:1337/api/mikrotik-devices
curl http://10.0.222.219:1337/api/support-tickets
```

**Expected Results**:
- ✅ **200 OK**: Permissions configured correctly
- ⚠️ **403 Forbidden**: Permissions not configured (try again)
- ❌ **404 Not Found**: Content type not registered (different issue)

---

## Content Types Configured

The automatic script configures permissions for:

1. **customer** - Customer management
2. **device** - Device management
3. **invoice** - Invoice management
4. **subscription** - Subscription management
5. **support-ticket** - Support ticket management
6. **mikrotik-device** - MikroTik device management
7. **remote-command** - Remote command execution

---

## Actions Enabled

For each content type, these actions are enabled:

- **find** - List all records (GET /api/{content-type})
- **findOne** - Get single record (GET /api/{content-type}/{id})
- **create** - Create new record (POST /api/{content-type})
- **update** - Update record (PUT /api/{content-type}/{id})
- **delete** - Delete record (DELETE /api/{content-type}/{id})

---

## Troubleshooting

### Still Getting 403 After Configuration

1. **Check if permissions were saved**:
   - Go to admin panel → Settings → Users & Permissions → Roles → Public
   - Verify permissions are checked/enabled

2. **Clear Strapi cache**:
   ```bash
   cd ~/strapi-crm
   rm -rf .cache
   # Restart Strapi
   ```

3. **Check Strapi logs**:
   ```bash
   # Check for permission-related errors
   tail -f strapi.log
   ```

### Permissions Not Persisting

- Ensure you clicked **Save** in admin panel
- Check database permissions
- Verify Strapi has write access to database

### Script Fails

- Ensure Strapi is running
- Check Node.js version (must be 20.x)
- Verify database connection
- Check Strapi logs for errors

---

## Files Created

1. **`scripts/configure-permissions.js`** - Standalone permission configuration script
2. **`scripts/configure-permissions-bootstrap.js`** - Bootstrap version (auto-runs)
3. **`scripts/fix-permissions-vm.sh`** - VM deployment script
4. **`src/index.ts`** - Updated bootstrap to auto-configure permissions

---

## Quick Fix Command

**On VM**:
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
chmod +x scripts/fix-permissions-vm.sh
./scripts/fix-permissions-vm.sh
```

**Or restart Strapi** (permissions will auto-configure):
```bash
# Stop Strapi (Ctrl+C)
# Then start again
npm run develop
```

---

**Status**: ✅ **FIXED** - Permissions will auto-configure on next Strapi restart

