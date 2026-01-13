# Next Steps - Deploy and Test

## Step 1: Deploy Fixed Files to VM

### Files to Deploy

The following files have been fixed and need to be deployed to the VM:

1. **Locale Prefix Fixes:**
   - `snms-frontend/snms-cmr/src/app/[locale]/devices/page.tsx`
   - `snms-frontend/snms-cmr/src/app/[locale]/subscriptions/page.tsx`
   - `snms-frontend/snms-cmr/src/app/[locale]/invoices/page.tsx`
   - `snms-frontend/snms-cmr/src/app/[locale]/tickets/page.tsx`

2. **New Routing Files:**
   - `snms-frontend/snms-cmr/src/app/[locale]/devices/new/page.tsx`
   - `snms-frontend/snms-cmr/src/app/[locale]/invoices/new/page.tsx`

### Deployment Method

**Option 1: Manual SCP (recommended for these specific files)**

```bash
# From local machine, navigate to project root
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp

# Deploy locale prefix fixes
scp snms-frontend/snms-cmr/src/app/\[locale\]/devices/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/devices/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/subscriptions/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/subscriptions/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/invoices/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/tickets/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/tickets/page.tsx

# Deploy new routing files
scp snms-frontend/snms-cmr/src/app/\[locale\]/devices/new/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/devices/new/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new/page.tsx
```

**Option 2: Using rsync (if available)**

```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp

# Sync the entire frontend directory (slower but more complete)
rsync -avz --progress snms-frontend/snms-cmr/ sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/
```

## Step 2: Restart Services on VM

### 2.1 Restart Strapi Backend

SSH into VM and run:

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

**Verify Backend Started:**
```bash
# Wait 30 seconds
sleep 30
curl -s http://localhost:1337/_health
# Should return HTTP 204 or 200

# Check logs
tail -50 /tmp/strapi-crm.log
```

### 2.2 Restart Next.js Frontend

On VM:

```bash
cd ~/strapi-crm/snms-frontend/snms-cmr
pkill -f 'vite\|next' || true
sleep 2
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
rm -rf .next  # Clear cache
nohup npm run dev > /tmp/strapi-frontend.log 2>&1 &
```

**Verify Frontend Started:**
```bash
# Wait 60 seconds for Next.js to compile
sleep 60
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
# Should return HTTP 200

# Check logs
tail -50 /tmp/strapi-frontend.log
```

## Step 3: Test Frontend

Open browser and navigate to: `http://10.0.222.219:3000/pl`

### Critical Tests

#### 3.1 Test Routing (Previously Broken Pages)
- [ ] **Devices New**: Navigate to `/pl/devices/new` - Should show form (was 404)
- [ ] **Invoices New**: Navigate to `/pl/invoices/new` - Should show form (was 404)

#### 3.2 Test Locale Prefixes
- [ ] Navigate from dashboard to customers - URL should be `/pl/customers`
- [ ] Navigate from customers to devices - URL should be `/pl/devices`
- [ ] Click "New Device" button - URL should be `/pl/devices/new`
- [ ] Click "New Invoice" button - URL should be `/pl/invoices/new`
- [ ] Verify no 404 errors due to missing locale prefix

#### 3.3 Test Customer Column in Devices
- [ ] Navigate to `/pl/devices`
- [ ] Verify "Klient" (Customer) column is visible in table
- [ ] Verify customer names/links display correctly

#### 3.4 Test Customer Names in Tickets
- [ ] Navigate to `/pl/tickets/new`
- [ ] Open customer dropdown
- [ ] Verify customer names show as "FirstName LastName" (not "LastName, undefined")

### Complete Testing Checklist

See `COMPLETE_TEST_AND_RESTART_GUIDE.md` for full testing checklist covering:
- Dashboard
- All list pages (customers, devices, subscriptions, invoices, tickets)
- All new/create pages
- All detail pages
- Navigation and links
- Form submissions
- Data display

## Step 4: Debug and Fix Issues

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

### If Routes Return 404

1. **Clear Next.js cache:**
   ```bash
   cd ~/strapi-crm/snms-frontend/snms-cmr
   rm -rf .next
   npm run dev
   ```

2. **Verify files exist:**
   ```bash
   ls -la ~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/devices/new/page.tsx
   ls -la ~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new/page.tsx
   ```

3. **Check for compilation errors:**
   ```bash
   tail -100 /tmp/strapi-frontend.log | grep -i error
   ```

### If Browser Shows Errors

1. **Open Developer Tools (F12)**
2. **Check Console tab** for JavaScript errors
3. **Check Network tab** for failed API calls
4. **Verify API endpoints:**
   ```bash
   curl http://10.0.222.219:1337/api/customers
   curl http://10.0.222.219:1337/api/devices
   ```

## Step 5: Document Results

After testing, update the testing report:

1. Create or update `TESTING_RESULTS_[DATE].md`
2. Document:
   - Which pages work correctly
   - Which pages have issues
   - Any new errors found
   - Comparison to expected behavior
   - Comparison to LMS functionality

## Quick Command Reference

### All-in-One Deployment Script (run locally)

```bash
#!/bin/bash
# deploy-fixes.sh

VM_USER="sarnask8"
VM_HOST="10.0.222.219"
VM_PATH="~/strapi-crm"
LOCAL_PATH="/media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp"

cd "$LOCAL_PATH"

echo "Deploying fixed files..."
scp snms-frontend/snms-cmr/src/app/\[locale\]/devices/page.tsx ${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/devices/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/subscriptions/page.tsx ${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/subscriptions/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/invoices/page.tsx ${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/tickets/page.tsx ${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/tickets/page.tsx

echo "Deploying new routing files..."
scp snms-frontend/snms-cmr/src/app/\[locale\]/devices/new/page.tsx ${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/devices/new/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new/page.tsx ${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new/page.tsx

echo "Files deployed! Now restart services on VM."
```

### All-in-One Restart Script (run on VM)

```bash
#!/bin/bash
# restart-services.sh

echo "Restarting Strapi Backend..."
cd ~/strapi-crm
pkill -f 'strapi develop' || true
sleep 2
lsof -ti:1337 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &
echo "Backend restarting... (check logs: tail -f /tmp/strapi-crm.log)"

sleep 5

echo "Restarting Next.js Frontend..."
cd ~/strapi-crm/snms-frontend/snms-cmr
pkill -f 'vite\|next' || true
sleep 2
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
rm -rf .next
nohup npm run dev > /tmp/strapi-frontend.log 2>&1 &
echo "Frontend restarting... (check logs: tail -f /tmp/strapi-frontend.log)"

echo "Services restarting. Wait 60 seconds then test at http://localhost:3000/pl"
```

## Current Status

✅ **Code fixes complete**
✅ **Files ready for deployment**
⏳ **Awaiting deployment to VM**
⏳ **Awaiting service restart**
⏳ **Awaiting browser testing**

## Notes

- SSH password authentication required: `1234qwer`
- Files are currently only on local machine
- Services need to be restarted after deployment
- Next.js cache should be cleared (`.next` folder)
- Allow 30-60 seconds for services to fully start








