# Quick Seed Guide - Fill with Example Data

## 🚀 Quick Start (3 Steps)

### Step 1: Start Strapi

```bash
cd strapi-crm-cp
npm run develop
```

Wait for "Server started" message.

### Step 2: Configure Permissions (First Time Only)

1. Open: http://localhost:1337/admin
2. Go to: **Settings** → **Users & Permissions Plugin** → **Roles** → **Public**
3. Enable permissions for each content type:
   - ✅ `find` (List)
   - ✅ `findOne` (Read)
   - ✅ `create` (Create)
   - ✅ `update` (Update)
   - ✅ `delete` (Delete)

### Step 3: Run Seed Script

**Option A: Node.js (Cross-platform)**
```bash
node scripts/seed-via-api.js
```

**Option B: PowerShell (Windows)**
```powershell
.\scripts\seed-via-api.ps1
```

**Option C: With Custom API URL**
```bash
API_URL=http://10.0.222.219:1337/api node scripts/seed-via-api.js
```

---

## ✅ What Gets Created

- **5 Customers** - Jan Kowalski, Anna Nowak, Piotr Wiśniewski, Maria Dąbrowska, Tomasz Lewandowski
- **2 MikroTik Devices** - Router-GW-01, Switch-Core-01
- **4 Subscriptions** - Internet 100/10, 200/20, 500/50, 1000/100 plans
- **4 Devices** - Customer routers, GPON, PC, Switch (various statuses)
- **4 Invoices** - Paid, unpaid, and overdue invoices
- **4 Support Tickets** - Different priorities and subjects
- **2 Remote Commands** - DHCP lease check, Ping test

All with proper relationships linked together!

---

## 📋 Verify Data

### Via API

```bash
# List customers
curl http://localhost:1337/api/customers

# List subscriptions
curl http://localhost:1337/api/subscriptions

# List devices
curl http://localhost:1337/api/devices
```

### Via Admin Panel

1. Open: http://localhost:1337/admin
2. Navigate to each content type in the sidebar
3. You should see the example data

### Via Frontend

1. Start frontend (if configured)
2. Navigate to Customers, Devices, Subscriptions pages
3. Example data should be visible

---

## 🔄 Re-running the Script

The script is **idempotent** - it checks for existing records by unique fields and skips duplicates. You can safely run it multiple times.

To completely re-seed:
1. Delete existing records via Admin Panel
2. Run the seed script again

---

## 🌐 Running on VM

```bash
# SSH to VM
ssh sarnask8@10.0.222.219

# Navigate to project
cd ~/strapi-crm

# Make sure Strapi is running
ps aux | grep strapi

# Run seed script
node scripts/seed-via-api.js

# Or with VM API URL (from local machine)
API_URL=http://10.0.222.219:1337/api node scripts/seed-via-api.js
```

---

## 📚 Full Documentation

For detailed instructions, troubleshooting, and customization:
- **`scripts/SEED_DATA_README.md`** - Complete guide

---

## ⚠️ Troubleshooting

### Error: 401/403 Unauthorized
→ Configure permissions in Admin Panel (Step 2)

### Error: 404 Not Found
→ Content types must exist in database first

### Error: Connection Refused
→ Make sure Strapi is running

### Duplicate Key Errors
→ Script skips duplicates automatically (safe to re-run)

---

**That's it! Your database will be filled with realistic example data.** 🎉





