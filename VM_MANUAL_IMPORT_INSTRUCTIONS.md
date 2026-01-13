# Manual Import Instructions for VM

Based on file verification, all necessary files exist on the VM. To fix the 404 errors, you need to import the content types.

## Current Status on VM

✅ All route files exist (12 files)  
✅ All schema files exist (9 files)  
✅ Export folder exists with all required files  
❌ Content types not registered in database (causing 404 errors)

## Solution: Import Content Types

### Method 1: Using Strapi CLI Transfer (Recommended)

**Important**: Strapi must be **stopped** before importing.

```bash
# SSH into VM
ssh sarnask8@10.0.222.219

# Navigate to project
cd ~/strapi-crm

# Stop Strapi (find and kill the process)
ps aux | grep strapi
# Kill the process: kill <PID>
# Or if running in terminal: Ctrl+C

# Import content types
npx strapi transfer --from strapi-export

# Start Strapi again
npm run develop
```

### Method 2: If `strapi transfer` doesn't work

Try alternative commands:

```bash
# Option A
npx strapi import -f strapi-export

# Option B - Check available commands
npx strapi --help
```

### Method 3: Install Import Plugin

If CLI doesn't work, install a plugin:

```bash
cd ~/strapi-crm
npm install strapi-plugin-import-export-entries
npm run build
npm run develop
```

Then import via admin panel: Settings → Import/Export

### Method 4: Manual Creation via Admin Panel

If import doesn't work, create content types manually:

1. Access admin panel: http://10.0.222.219:1337/admin
2. Go to: **Content-Type Builder**
3. For each content type, click **Create new collection type**
4. Use the schema files as reference:
   - `src/api/customer/content-types/customer/schema.json`
   - `src/api/device/content-types/device/schema.json`
   - etc.

## After Import: Configure Permissions

1. Access admin panel: http://10.0.222.219:1337/admin
2. Go to: **Settings → Users & Permissions Plugin → Roles**
3. Click: **Public** role
4. Enable permissions for each content type:
   - ✅ `find` (List all)
   - ✅ `findOne` (Get single)
   - ✅ `create`, `update`, `delete` (as needed)
5. Save

## Verify Fix

After import and permission configuration:

```bash
# Test endpoints
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/devices
curl http://localhost:1337/api/invoices

# Expected: HTTP 200 (if public) or 401/403 (if requires auth)
# NOT: HTTP 404
```

## Quick Test Script

Create and run this on VM:

```bash
#!/bin/bash
BASE_URL="http://localhost:1337"

echo "Testing endpoints..."
for endpoint in customers devices invoices subscriptions support-tickets remote-commands mikrotik-devices; do
    code=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/${endpoint}")
    if [ "$code" = "200" ]; then
        echo "✅ ${endpoint}: OK"
    elif [ "$code" = "401" ] || [ "$code" = "403" ]; then
        echo "🔒 ${endpoint}: Registered (needs auth/permissions)"
    elif [ "$code" = "404" ]; then
        echo "❌ ${endpoint}: NOT REGISTERED"
    else
        echo "⚠️  ${endpoint}: HTTP ${code}"
    fi
done
```

Save as `test_endpoints.sh`, make executable: `chmod +x test_endpoints.sh`, run: `./test_endpoints.sh`

