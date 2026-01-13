# Solution Based on Official Strapi Documentation

**Reference**: [Strapi Official Documentation](https://docs.strapi.io)

## Current Issue

All API endpoints return **404 Not Found** because content types are not registered in the database.

## Official Strapi Documentation Findings

According to the [Strapi REST API documentation](https://docs.strapi.io/cms/api/rest):

> **"Strapi automatically generates API endpoints for each content type"**

**Key Finding**: Routes are only generated **when content types are created/registered** in the database.

### Why 404 Errors Occur

From the [Strapi troubleshooting guides](https://docs.strapi.io/cms/api/rest):
1. Content types must be **created via Content-Type Builder** OR imported
2. Schema files (`schema.json`) are metadata definitions only
3. **Content types must be registered in database** for routes to work

## Official Solution

### Method 1: Create Content Types via Admin Panel (Recommended)

This is the standard method per Strapi documentation:

1. **Access Admin Panel**:
   ```
   http://10.0.222.219:1337/admin
   ```

2. **Navigate to Content-Type Builder**:
   - Click "Content-Type Builder" in left sidebar
   - This is where you create/register content types

3. **Create Each Content Type**:
   - Click "Create new collection type"
   - Enter Display Name and API IDs
   - Add fields according to schema files
   - Save

4. **Configure Permissions**:
   According to [Users & Permissions documentation](https://docs.strapi.io/cms/features/users-permissions):
   - Settings → Users & Permissions Plugin → Roles
   - Select "Public" role
   - Enable permissions (`find`, `findOne`, etc.) for each content type

5. **Verify Routes**:
   - After creation, routes are automatically generated
   - Test: `curl http://localhost:1337/api/customers`
   - Should return data or 401/403 (not 404)

### Method 2: Use Import Plugin (If Available)

If an import plugin is installed, you can import via admin panel:

1. Check for Import/Export options in admin panel Settings
2. Install plugin if needed: `npm install strapi-plugin-import-export-entries`
3. Use plugin UI to import from `strapi-export/` folder

## Why `strapi transfer` Doesn't Work

The `strapi transfer` command is designed for:
- **Remote-to-remote** transfers between Strapi instances
- **Not for local import** from export folders

This is confirmed by the command syntax requiring URLs, not local paths.

## Content Types That Need to Be Created

Based on schema files in `src/api/*/content-types/*/schema.json`:

1. **Customer** - `api::customer.customer`
2. **Device** - `api::device.device`
3. **Invoice** - `api::invoice.invoice`
4. **Subscription** - `api::subscription.subscription`
5. **Support Ticket** - `api::support-ticket.support-ticket`
6. **Remote Command** - `api::remote-command.remote-command`
7. **MikroTik Device** - `api::mikrotik-device.mikrotik-device`

## Step-by-Step: Create Customer Content Type

**Reference**: Schema file: `src/api/customer/content-types/customer/schema.json`

1. Admin Panel → Content-Type Builder
2. Click "Create new collection type"
3. **Display Name**: `Customer`
4. **API ID (singular)**: `customer`
5. **API ID (plural)**: `customers`
6. Click "Continue"
7. Add fields (refer to schema.json):
   - customerId (Text, Required, Unique)
   - firstName (Text, Required)
   - lastName (Text, Required)
   - email (Email, Required, Unique)
   - phone (Text)
   - address (Textarea)
   - city (Text)
   - postalCode (Text)
   - country (Text)
   - status (Enumeration: active, suspended, cancelled, pending)
   - registrationDate (Date, Required)
   - notes (Rich text)
8. Enable "Draft & Publish" if needed
9. Click "Save"
10. Strapi will rebuild and generate routes automatically

**Repeat for all 7 content types**

## After Creation: Configure Permissions

Per [Strapi REST API documentation](https://docs.strapi.io/cms/api/rest):

1. Settings → Users & Permissions Plugin → Roles
2. Select "Public" role (or "Authenticated" if using auth)
3. For each content type, enable:
   - ✅ `find` (List all records)
   - ✅ `findOne` (Get single record)
   - ✅ `create`, `update`, `delete` (as needed)
4. Save

## Verification

After content types are created:

```bash
# Test endpoints
curl http://localhost:1337/api/customers
# Expected: JSON data or 401/403 (not 404)

curl http://localhost:1337/api/devices
# Expected: JSON data or 401/403 (not 404)
```

## Expected Behavior After Fix

- ✅ Routes automatically generated for each content type
- ✅ `/api/customers` → Returns data or 401/403 (not 404)
- ✅ `/api/devices` → Returns data or 401/403 (not 404)
- ✅ Custom routes like `/api/devices/1/status` will work once base content type exists

## References

- [Strapi REST API](https://docs.strapi.io/cms/api/rest)
- [Content-Type Builder](https://docs.strapi.io/user-docs/content-type-builder)
- [Users & Permissions](https://docs.strapi.io/cms/features/users-permissions)
- [Troubleshooting 404 Errors](https://docs.strapi.io/cms/api/rest)

## Summary

**Solution**: Create content types via **Content-Type Builder** in admin panel. This is the official Strapi method for registering content types. Schema files are reference only - content types must be created/registered for routes to work.

