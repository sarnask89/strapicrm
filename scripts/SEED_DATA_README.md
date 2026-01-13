# Seed Example Data - Instructions

This directory contains scripts to populate all content types with example data for testing and development.

## Available Scripts

### 1. `seed-via-api.js` (Recommended - Easy to Use) ⭐

**Uses REST API calls** - Works when Strapi is running

**Prerequisites**:
- Strapi must be running (`npm run develop`)
- Permissions must be configured for content types (Settings → Users & Permissions → Roles → Public/Authenticated)

**Usage**:

```bash
# Make sure Strapi is running first
npm run develop

# In another terminal, run the seed script
node scripts/seed-via-api.js

# Or specify API URL
API_URL=http://localhost:1337/api node scripts/seed-via-api.js

# Or with authentication token
JWT_TOKEN=your_jwt_token node scripts/seed-via-api.js
```

### 1b. `seed-via-api.ps1` (PowerShell Version - Windows)

**Same functionality as `seed-via-api.js` but for PowerShell/Windows**

**Usage**:

```powershell
# Make sure Strapi is running first
npm run develop

# In PowerShell, run the seed script
.\scripts\seed-via-api.ps1

# Or specify API URL
$env:API_URL="http://localhost:1337/api"; .\scripts\seed-via-api.ps1

# Or with authentication token
$env:JWT_TOKEN="your_jwt_token"; .\scripts\seed-via-api.ps1
```

**What it creates**:
- 5 Customers
- 2 MikroTik Devices
- 4 Subscriptions
- 4 Devices
- 4 Invoices
- 4 Support Tickets
- 2 Remote Commands

All with proper relationships linked together.

---

### 2. `seed-example-data.js` (Advanced - Uses Strapi entityService)

**Uses Strapi's entityService directly** - Requires Strapi initialization

**Usage**:

```bash
# Run via Strapi console
npm run strapi console
# Then in console:
> require('./scripts/seed-example-data.js')

# Or run directly (may require adjustments)
node scripts/seed-example-data.js
```

**Note**: This script initializes Strapi internally, which may be more complex to run.

---

## Quick Start

### Step 1: Start Strapi

```bash
cd strapi-crm-cp
npm run develop
```

Wait for Strapi to fully start (check for "Server started" message).

### Step 2: Configure Permissions (First Time Only)

1. Open Admin Panel: http://localhost:1337/admin
2. Go to: **Settings** → **Users & Permissions Plugin** → **Roles**
3. Click on **Public** role
4. For each content type, enable:
   - ✅ `find` (List)
   - ✅ `findOne` (Read)
   - ✅ `create` (Create)
   - ✅ `update` (Update)
   - ✅ `delete` (Delete)

Content types to configure:
- Customer
- Subscription
- Device
- Invoice
- MikroTik Device
- Remote Command
- Support Ticket

### Step 3: Run Seed Script

```bash
# In a new terminal (while Strapi is running)
node scripts/seed-via-api.js
```

### Step 4: Verify Data

```bash
# Test API endpoints
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/subscriptions
curl http://localhost:1337/api/devices

# Or view in Admin Panel
# http://localhost:1337/admin
```

---

## Example Data Created

### Customers (5)

1. **Jan Kowalski** (CUST001) - Active customer, Warszawa
2. **Anna Nowak** (CUST002) - Active customer, Kraków
3. **Piotr Wiśniewski** (CUST003) - Pending customer, Gdańsk
4. **Maria Dąbrowska** (CUST004) - Active customer, Poznań
5. **Tomasz Lewandowski** (CUST005) - Suspended customer, Wrocław

### MikroTik Devices (2)

1. **Router-GW-01** - CCR1009-7G-1C-1S+ router
2. **Switch-Core-01** - CRS326-24G-2S+ switch

### Subscriptions (4)

1. Internet 100/10 - 49.99 PLN/month
2. Internet 200/20 - 79.99 PLN/month
3. Internet 500/50 - 129.99 PLN/month
4. Internet 1000/100 - 199.99 PLN/month

### Devices (4)

1. Customer router (online)
2. GPON device (online)
3. Customer PC (offline)
4. Switch (maintenance)

### Invoices (4)

- Various invoice statuses (paid, unpaid, overdue)
- Linked to customers and subscriptions

### Support Tickets (4)

- Different priorities (low, medium, high)
- Various subjects and descriptions

### Remote Commands (2)

- DHCP lease check command
- Ping test command

---

## Troubleshooting

### Error: 401 Unauthorized or 403 Forbidden

**Solution**: Configure permissions in Admin Panel (see Step 2 above)

### Error: 404 Not Found

**Solution**: 
- Content types must be created in database first
- Check if content types exist in Content-Type Builder
- Restart Strapi after creating content types

### Error: Connection Refused

**Solution**: 
- Make sure Strapi is running
- Check if API_URL is correct (default: http://localhost:1337/api)
- Verify Strapi is accessible: `curl http://localhost:1337/_health`

### Duplicate Key Errors

**Solution**: 
- Script checks for existing records and skips duplicates
- If you want to re-seed, delete existing records first via Admin Panel

### Script Hangs or Takes Long Time

**Solution**:
- Check Strapi logs for errors
- Make sure database is accessible
- Verify all content types are properly configured

---

## Running on VM

To seed data on VM:

```bash
# SSH to VM
ssh sarnask8@10.0.222.219

# Navigate to project
cd ~/strapi-crm

# Make sure Strapi is running
# (Check with: ps aux | grep strapi)

# Run seed script
node scripts/seed-via-api.js

# Or specify VM API URL
API_URL=http://10.0.222.219:1337/api node scripts/seed-via-api.js
```

---

## Customizing Example Data

Edit `seed-via-api.js` to customize:
- Number of records
- Field values
- Relationships
- Data types

The script structure is straightforward - just modify the arrays (customers, subscriptions, etc.) with your desired data.

---

## Notes

- **Idempotent**: Script checks for existing records and skips duplicates
- **Safe to re-run**: Won't create duplicate records (by unique fields)
- **Relationships**: All relationships are properly linked
- **Dates**: Uses relative dates (days ago) for realistic data
- **Realistic Data**: Polish addresses, phone numbers, email formats

---

**Last Updated**: 2025-01-XX

