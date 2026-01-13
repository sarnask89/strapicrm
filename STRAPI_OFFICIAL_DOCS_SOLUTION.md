# Strapi Route 404 Solution - Based on Official Documentation

**Reference**: [Strapi Official Documentation](https://docs.strapi.io)

## Key Finding from Official Documentation

According to the [Routes documentation](https://docs.strapi.io/cms/backend-customization/routes):

> **"Strapi routes handle requests to your content and are auto-generated for your content-types."**

**Critical Understanding**: Routes are auto-generated when content-types are **CREATED**, not just when schema files exist.

## Request Flow in Strapi

From the official documentation, here's how Strapi handles requests:

1. **Request received** → Strapi server receives the request
2. **Global middlewares** → Run in sequential order
3. **Route** → Request hits a route (auto-generated for content-types OR custom routes)
4. **Route policies** → Read-only validation step
5. **Route middlewares** → Control request flow
6. **Controllers** → Execute code once route is reached
7. **Services** → Optional reusable logic
8. **Models** → Interact with database via Document Service API
9. **Response** → Returns through middlewares

**Reference**: Official Strapi backend customization flow

## Root Cause of 404 Errors

The documentation confirms:

> **"By default, Strapi generates route files for all the content-types that you create"**

**Problem**: Your schema files (`schema.json`) exist, but the content-types haven't been **created/registered** in Strapi's database yet. Schema files are metadata definitions - they don't automatically register content-types.

## Solution: Import Content Types

### Method 1: Using Strapi Import/Export (Recommended)

**Reference**: [Strapi Export Documentation](https://docs.strapi.io/cms/features/data-management)

Strapi provides an export/import feature:

```bash
# Export (already done - you have strapi-export/ folder)
strapi export

# Import on VM
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
strapi import -f strapi-export/
```

**Note**: The `strapi-export/` folder exists on the VM and contains:
- `configuration/` - Content type configurations
- `schemas/` - Schema definitions
- `entities/` - Actual content data (if any)
- `links/` - Relationship links
- `metadata.json` - Export metadata

### Method 2: Via Admin Panel Import

1. Access admin panel: http://10.0.222.219:1337/admin
2. Navigate to: **Settings → Import & Export**
3. Click: **Import Data**
4. Select: `strapi-export/` folder or upload the export file
5. Wait for import to complete
6. Strapi will automatically register content-types and generate routes

### Method 3: Via Content-Type Builder (Manual)

If import doesn't work, create content-types manually:

1. Go to: **Content-Type Builder** in admin panel
2. Click: **Create new collection type**
3. For each content-type in `src/api/*/content-types/*/schema.json`:
   - Enter Display Name
   - Enter API ID (singular and plural)
   - Add all fields as defined in schema.json
   - Configure relations
   - Save

**Note**: This is time-consuming but ensures correctness.

## After Import: Configure Permissions

**Reference**: [Users & Permissions Plugin](https://docs.strapi.io/cms/features/users-permissions)

According to Strapi docs, **by default all content-types are private**. You need to configure permissions:

1. Go to: **Settings → Users & Permissions Plugin → Roles**
2. Select role: **Public** (for unauthenticated access) or **Authenticated**
3. Enable permissions for each content-type:
   - ✅ `find` - List all records
   - ✅ `findOne` - Get single record
   - ✅ `create`, `update`, `delete` - As needed

## Verify Route Registration

After import, routes are automatically generated. Test with:

```bash
# On VM
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/devices
curl http://localhost:1337/api/invoices
```

Expected responses:
- **200 OK** → Content-type registered, permissions configured
- **401/403** → Content-type registered, needs authentication/permissions
- **404 Not Found** → Content-type not registered (need to import)

## Custom Routes

**Reference**: [Custom Routes Documentation](https://docs.strapi.io/cms/backend-customization/routes)

Your custom routes in `src/api/*/routes/custom-*.js` are loaded automatically, but they reference content-types that must exist first:

```javascript
// custom-device.js
module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/devices/:id/status',
      handler: 'device.checkStatus',  // Requires 'device' content-type to exist
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};
```

**Important**: Custom routes will return 404 if the base content-type doesn't exist.

## Strapi Commands Reference

**Reference**: [Strapi CLI Documentation](https://docs.strapi.io/cms/cli)

### Development Mode
```bash
npm run develop  # Auto-reloads on file changes, enables Content-Type Builder
```

### Production Mode
```bash
npm run build    # Builds admin panel
npm run start    # Production mode (Content-Type Builder disabled)
```

### Import/Export
```bash
strapi export           # Export project data
strapi export -f name   # Export to specific file
strapi import -f path   # Import from file/folder
```

## Troubleshooting Checklist

After import, verify:

- [ ] **Content-types visible** in Content-Type Builder
- [ ] **Routes generated** - Test `/api/:pluralApiId` endpoints
- [ ] **Permissions configured** - Settings → Users & Permissions
- [ ] **Custom routes work** - Test custom endpoints like `/api/devices/1/status`
- [ ] **Strapi restarted** - If changes made after server start

## Understanding the Difference

### Schema Files (`schema.json`)
- ✅ **Purpose**: Metadata definition of content structure
- ✅ **Location**: `src/api/*/content-types/*/schema.json`
- ✅ **When used**: Strapi reads these when content-types are created
- ❌ **Not enough**: Don't automatically register content-types

### Content-Type Registration
- ✅ **Purpose**: Actual registration in Strapi database
- ✅ **When happens**: Via Content-Type Builder OR import
- ✅ **Result**: Routes are auto-generated
- ✅ **Required**: Must happen before routes work

## Quick Test After Import

Create a simple test script:

```bash
#!/bin/bash
BASE_URL="http://localhost:1337"

echo "Testing Strapi API endpoints..."
echo ""

endpoints=(
  "customers"
  "devices"
  "invoices"
  "subscriptions"
  "support-tickets"
  "remote-commands"
  "mikrotik-devices"
)

for endpoint in "${endpoints[@]}"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/${endpoint}")
  case $code in
    200)
      echo "✅ ${endpoint}: OK (registered & public)"
      ;;
    401|403)
      echo "🔒 ${endpoint}: Registered but requires auth/permissions"
      ;;
    404)
      echo "❌ ${endpoint}: NOT REGISTERED (need to import)"
      ;;
    *)
      echo "⚠️  ${endpoint}: HTTP ${code}"
      ;;
  esac
done
```

## References

- [Routes Documentation](https://docs.strapi.io/cms/backend-customization/routes)
- [REST API Reference](https://docs.strapi.io/cms/api/rest)
- [Content-Type Builder](https://docs.strapi.io/user-docs/content-type-builder)
- [Import & Export](https://docs.strapi.io/cms/features/data-management)
- [Users & Permissions](https://docs.strapi.io/cms/features/users-permissions)
- [Backend Customization Flow](https://docs.strapi.io/cms/backend-customization)

## Summary

**The Issue**: Routes return 404 because content-types exist only as schema files, not as registered content-types in the database.

**The Solution**: Import content-types via admin panel or CLI using the `strapi-export/` folder.

**After Import**: Routes are auto-generated, then configure permissions in Users & Permissions plugin.

