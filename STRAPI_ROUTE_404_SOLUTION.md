# Strapi Route 404 Solution - Based on Official Documentation

**Reference**: [Strapi Documentation](https://docs.strapi.io)

## Problem Summary

All API endpoints return **404 Not Found** even though:
- ✅ Route files exist (`src/api/*/routes/*.js`)
- ✅ Content type schemas exist (`src/api/*/content-types/*/schema.json`)
- ✅ Strapi is running on port 1337

## Root Cause (From Strapi Docs)

According to [Strapi REST API Documentation](https://docs.strapi.io/cms/api/rest), **Strapi automatically generates API endpoints when a content type is CREATED**, not just when schema files exist.

**Key Finding**: Schema files (`schema.json`) are **metadata definitions**. They don't automatically register content types in the database. Content types must be:

1. **Created via Content-Type Builder** in the admin panel, OR
2. **Imported** via Import & Export feature, OR
3. **Registered in the database** through migration/CLI

## Solution Steps

### Step 1: Import Content Types via Admin Panel (Recommended)

**Reference**: [Strapi Import & Export Documentation](https://docs.strapi.io/user-docs/settings/import-export)

1. **Access Admin Panel**:
   ```bash
   # On VM
   curl http://localhost:1337/admin
   # Or access via browser: http://10.0.222.219:1337/admin
   ```

2. **Navigate to Import & Export**:
   - Go to: **Settings → Import & Export**
   - Click: **Import Data**
   - Select the `strapi-export/` folder

3. **Import Process**:
   - Strapi will read the export files and register content types
   - Routes will be automatically generated after import

### Step 2: Verify Content Types are Registered

**Reference**: [Content-Type Builder Documentation](https://docs.strapi.io/user-docs/content-type-builder)

After import, verify in admin panel:
- **Content-Type Builder** should show all content types
- Each content type should have all fields defined

### Step 3: Configure Permissions

**Reference**: [Users & Permissions Documentation](https://docs.strapi.io/cms/features/users-permissions)

By default, all content types are **private**. Configure permissions:

1. Go to: **Settings → Users & Permissions Plugin → Roles**
2. Select: **Public** or **Authenticated** role
3. Enable permissions for each content type:
   - `find` - to list records
   - `findOne` - to get a single record
   - `create`, `update`, `delete` - as needed

### Step 4: Restart Strapi (If Needed)

After importing, restart Strapi to ensure routes are registered:

```bash
# On VM
cd ~/strapi-crm
# If using PM2
pm2 restart strapi-crm
# Or if running directly
# Stop current process (Ctrl+C) and restart
npm run develop
```

### Step 5: Test Endpoints

**Reference**: [REST API Documentation](https://docs.strapi.io/cms/api/rest)

Test endpoints after import:

```bash
# List all customers
curl http://localhost:1337/api/customers

# Get single customer
curl http://localhost:1337/api/customers/1

# With populate (for relations)
curl http://localhost:1337/api/customers?populate=*
```

## Alternative: Create Content Types Manually

If import doesn't work, create content types manually:

1. Go to: **Content-Type Builder**
2. Click: **Create new collection type**
3. For each content type:
   - Enter Display Name (e.g., "Customer")
   - Enter API ID (e.g., "customer")
   - Add all fields as defined in `schema.json`
   - Configure relations
   - Save

**Note**: This is time-consuming for 9 content types but ensures everything is correct.

## Understanding Strapi Route Generation

**How Strapi Generates Routes**:

1. **Default CRUD Routes**: Created automatically when content type is registered
   - `GET /api/:pluralApiId` - List all
   - `GET /api/:pluralApiId/:id` - Get one
   - `POST /api/:pluralApiId` - Create
   - `PUT /api/:pluralApiId/:id` - Update
   - `DELETE /api/:pluralApiId/:id` - Delete

2. **Custom Routes**: Defined in `routes/*.js` files
   - These are registered when Strapi loads
   - But they won't work if the content type doesn't exist

**Reference**: [Custom Routes Documentation](https://docs.strapi.io/dev-docs/backend-customization/routes)

## Common Issues & Solutions

### Issue 1: Routes Still Return 404 After Import

**Solution**: Check permissions in Users & Permissions Plugin

### Issue 2: Draft & Publish Enabled

**Reference**: [Draft & Publish Documentation](https://docs.strapi.io/cms/api/rest/status)

If Draft & Publish is enabled, only published content is accessible:

```bash
# Get published content (default)
curl http://localhost:1337/api/customers

# Get draft content (requires auth)
curl http://localhost:1337/api/customers?status=draft \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Issue 3: Reserved Names

**Reference**: [Reserved Names Documentation](https://docs.strapi.io/cms/migration/v4-to-v5/breaking-changes/attributes-and-content-types-names-reserved)

Ensure content types don't use reserved names like:
- `strapi`
- `content-types`
- `components`
- etc.

## Verification Checklist

After following the solution:

- [ ] Content types visible in Content-Type Builder
- [ ] Permissions configured in Users & Permissions
- [ ] Strapi restarted after import
- [ ] `/api/customers` returns data (or 401/403 if not public)
- [ ] `/api/devices` returns data
- [ ] Custom routes like `/api/devices/1/status` work
- [ ] Admin panel accessible

## Quick Test Script

Run this after import to verify:

```bash
#!/bin/bash
BASE_URL="http://localhost:1337"

echo "Testing endpoints..."
for endpoint in customers devices invoices subscriptions support-tickets remote-commands mikrotik-devices; do
    code=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/${endpoint}")
    if [ "$code" = "200" ] || [ "$code" = "401" ] || [ "$code" = "403" ]; then
        echo "✅ ${endpoint}: HTTP $code"
    else
        echo "❌ ${endpoint}: HTTP $code"
    fi
done
```

## References

- [Strapi REST API](https://docs.strapi.io/cms/api/rest)
- [Content-Type Builder](https://docs.strapi.io/user-docs/content-type-builder)
- [Import & Export](https://docs.strapi.io/user-docs/settings/import-export)
- [Users & Permissions](https://docs.strapi.io/cms/features/users-permissions)
- [Custom Routes](https://docs.strapi.io/dev-docs/backend-customization/routes)
- [Error Handling](https://docs.strapi.io/cms/error-handling)

