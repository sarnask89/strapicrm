# Deployment Checklist

**Date**: 2025-01-23  
**Status**: ✅ Ready for Deployment

---

## Pre-Deployment Verification

### ✅ Files Updated
- [x] `scripts/configure-permissions-bootstrap.js` - Enhanced with all improvements
- [x] `src/index.ts` - Already configured to call bootstrap script

### ✅ Route Files Verified
- [x] `src/api/customer/routes/customer.js` - ✅ Correct
- [x] `src/api/device/routes/device.js` - ✅ Correct
- [x] `src/api/invoice/routes/invoice.js` - ✅ Correct
- [x] `src/api/subscription/routes/subscription.js` - ✅ Correct
- [x] `src/api/support-ticket/routes/support-ticket.js` - ✅ Correct
- [x] `src/api/mikrotik-device/routes/mikrotik-device.js` - ✅ Correct
- [x] `src/api/remote-command/routes/remote-command.js` - ✅ Correct

### ✅ Custom Routes Verified
- [x] `src/api/device/routes/custom-device.js` - ✅ Correct
- [x] `src/api/invoice/routes/custom-invoice.js` - ✅ Correct
- [x] `src/api/subscription/routes/custom-subscription.js` - ✅ Correct
- [x] `src/api/mikrotik-device/routes/custom-mikrotik-device.js` - ✅ Correct
- [x] `src/api/remote-command/routes/custom-remote-command.js` - ✅ Correct

---

## Deployment Steps

### Step 1: Deploy Files to VM

**Option A: Files already on VM** (if working directly on VM)
- Files should already be in place

**Option B: Copy from local to VM**
```bash
# From local machine
scp strapi-crm-cp/scripts/configure-permissions-bootstrap.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
scp strapi-crm-cp/src/index.ts sarnask8@10.0.222.219:~/strapi-crm/src/
```

### Step 2: Verify Files on VM

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm

# Run verification script
chmod +x scripts/deploy-and-verify.sh
./scripts/deploy-and-verify.sh
```

### Step 3: Stop Strapi (if running)

```bash
# Find Strapi process
ps aux | grep strapi | grep -v grep

# Stop Strapi
pkill -f "strapi.*develop"
# Or if running in terminal: Ctrl+C
```

### Step 4: Start Strapi

```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run develop
```

### Step 5: Watch Bootstrap Logs

Look for these messages in the logs:
```
🔐 Configuring permissions for Public role...
✅ Found Public role (ID: X)
   Configuring customer...
      ✅ Created: find
      ✅ Created: findOne
   ...
✅ Permissions configuration completed:
   Total processed: 45
   Created: X
   Updated: Y
   Already enabled: Z
🎉 Public role permissions configuration finished!
```

### Step 6: Verify Permissions

**Test API Endpoints:**
```bash
# Should return 200 OK (not 403)
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/devices
curl http://localhost:1337/api/invoices
curl http://localhost:1337/api/subscriptions
curl http://localhost:1337/api/mikrotik-devices
curl http://localhost:1337/api/support-tickets
```

**Expected Results:**
- ✅ **200 OK** - Permissions configured correctly
- ⚠️ **403 Forbidden** - Permissions not configured (check logs)
- ❌ **404 Not Found** - Content types not registered (different issue)

---

## Troubleshooting

### If Bootstrap Fails

1. **Check Strapi logs** for error messages
2. **Verify Public role exists**:
   - Access: `http://10.0.222.219:1337/admin`
   - Go to: Settings → Users & Permissions Plugin → Roles
   - Verify "Public" role exists

3. **Manual Configuration**:
   - Access: `http://10.0.222.219:1337/admin`
   - Go to: Settings → Users & Permissions Plugin → Roles → Public
   - Enable permissions for all content types
   - Save

### If Endpoints Still Return 403

1. **Check if bootstrap ran**:
   ```bash
   # Check Strapi logs for permission messages
   tail -100 ~/strapi-crm/strapi.log | grep -i permission
   ```

2. **Verify permissions in database**:
   - Access admin panel
   - Check Users & Permissions → Roles → Public
   - Verify permissions are enabled

3. **Clear cache and restart**:
   ```bash
   cd ~/strapi-crm
   rm -rf .cache
   npm run develop
   ```

### If Endpoints Return 404

This means content types are not registered in the database. This is a different issue from permissions.

**Solution**: Import content types via admin panel or CLI.

---

## Content Types Configured

The bootstrap script configures permissions for:

1. ✅ customer
2. ✅ device
3. ✅ invoice
4. ✅ subscription
5. ✅ support-ticket
6. ✅ mikrotik-device
7. ✅ remote-command
8. ✅ klienci
9. ✅ mtdev

**Total**: 9 content types × 5 actions = **45 permissions**

---

## Post-Deployment Verification

### ✅ Checklist

- [ ] Bootstrap script ran successfully
- [ ] Permissions configured (check logs)
- [ ] API endpoints return 200 OK
- [ ] Admin panel accessible
- [ ] No errors in Strapi logs

### ✅ Test Commands

```bash
# Test admin panel
curl http://10.0.222.219:1337/admin

# Test API endpoints
curl http://10.0.222.219:1337/api/customers
curl http://10.0.222.219:1337/api/devices
curl http://10.0.222.219:1337/api/invoices

# Test custom routes (requires auth)
curl -H "Authorization: Bearer <token>" http://10.0.222.219:1337/api/devices/1/status
```

---

## Status

✅ **Ready for Deployment**  
✅ **All Files Verified**  
✅ **Scripts Ready**

---

**Next**: Deploy to VM and restart Strapi










