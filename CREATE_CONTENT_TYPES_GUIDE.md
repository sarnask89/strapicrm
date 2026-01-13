# Quick Guide: Create Content Types via Admin Panel

**Solution**: Create content types manually via Content-Type Builder (official Strapi method)

## Access Admin Panel

```
http://10.0.222.219:1337/admin
```

## Content Types to Create

All 7 content types need to be created. Use schema files as reference:
- `src/api/customer/content-types/customer/schema.json`
- `src/api/device/content-types/device/schema.json`
- etc.

## Quick Reference: Customer Content Type

1. **Content-Type Builder** → "Create new collection type"
2. **Display Name**: Customer
3. **API IDs**: 
   - Singular: `customer`
   - Plural: `customers`
4. **Key Fields** (from schema.json):
   - customerId (Text, Required, Unique)
   - firstName (Text, Required)
   - lastName (Text, Required)
   - email (Email, Required, Unique)
   - phone, address, city, postalCode, country (Text/Textarea)
   - status (Enumeration: active, suspended, cancelled, pending)
   - registrationDate (Date, Required)
   - notes (Rich text)
5. **Enable**: Draft & Publish
6. **Save**

After saving, Strapi automatically:
- ✅ Registers content type in database
- ✅ Generates routes (`/api/customers`)
- ✅ Makes routes available

## Then Configure Permissions

Settings → Users & Permissions Plugin → Roles → Public → Enable permissions for all content types

## Test

```bash
curl http://localhost:1337/api/customers
# Should return data or 401/403 (NOT 404)
```

