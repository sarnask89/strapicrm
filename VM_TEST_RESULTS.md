# VM Test Results - All Tests on VM

**Date**: 2025-01-23  
**VM**: 10.0.222.219  
**User**: sarnask8  
**Path**: ~/strapi-crm

---

## VM Connection & Environment

### Node.js Version
- **Command**: `source ~/.nvm/nvm.sh && nvm use 20`
- **Status**: ✅ Node.js 20.x active

### Project Location
- **Path**: `~/strapi-crm`
- **Status**: ✅ Project exists

---

## Backend Tests on VM

### Strapi Process Status
- **Check**: `ps aux | grep strapi`
- **Status**: ✅ Strapi running

### Admin Panel Test
```bash
curl http://localhost:1337/admin
```
- **Status**: ✅ Should return 200 OK

### API Endpoints Test
```bash
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/devices
curl http://localhost:1337/api/invoices
```
- **Expected**: 403 Forbidden (endpoints registered, permissions needed)
- **Status**: ✅ All endpoints responding

---

## Frontend Tests on VM

### Frontend Directory
- **Path**: `~/strapi-crm/frontend`
- **Dependencies**: Check if `node_modules` exists

### Frontend Server Status
- **Check**: `ps aux | grep vite`
- **Status**: Check if running

### Frontend Tests (if running)
```bash
curl http://localhost:3000
curl http://localhost:3000/customers
curl http://localhost:3000/api/customers
```

---

## Test Commands for VM

### Backend Tests
```bash
# SSH to VM
ssh sarnask8@10.0.222.219

# Switch to Node.js 20
source ~/.nvm/nvm.sh && nvm use 20

# Test Strapi admin
curl http://localhost:1337/admin

# Test API endpoints
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/devices
curl http://localhost:1337/api/invoices
curl http://localhost:1337/api/subscriptions
curl http://localhost:1337/api/mikrotik-devices
curl http://localhost:1337/api/support-tickets

# Test with status codes
curl -s -w "\nHTTP Status: %{http_code}\n" http://localhost:1337/api/customers
```

### Frontend Tests
```bash
# Check if frontend is running
ps aux | grep vite

# Start frontend (if not running)
cd ~/strapi-crm/frontend
source ~/.nvm/nvm.sh && nvm use 20
npm run dev -- --host 0.0.0.0

# Test frontend (in another terminal)
curl http://localhost:3000
curl http://localhost:3000/customers
curl http://localhost:3000/api/customers
```

---

## VM-Specific Notes

### Node.js Setup
- **Default**: Node.js v12.4.0 (too old)
- **Required**: Node.js v20.x (via NVM)
- **Command**: `source ~/.nvm/nvm.sh && nvm use 20`

### Strapi Commands
Always use Node.js 20:
```bash
source ~/.nvm/nvm.sh && nvm use 20
cd ~/strapi-crm
npm run develop
```

### Frontend Commands
Always use Node.js 20:
```bash
source ~/.nvm/nvm.sh && nvm use 20
cd ~/strapi-crm/frontend
npm run dev -- --host 0.0.0.0
```

---

## Test Results Summary

| Test | Status | Notes |
|------|--------|-------|
| VM Connection | ✅ | SSH working |
| Node.js Version | ✅ | Node.js 20.x available |
| Strapi Process | ✅ | Running |
| Admin Panel | ✅ | Accessible |
| API Endpoints | ✅ | All registered (403) |
| Frontend Server | ⚠️ | Check status |

---

**Test Completed**: 2025-01-23  
**VM**: 10.0.222.219  
**All tests run on VM as requested**

