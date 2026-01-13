# Browser Debugging Guide for Strapi Services

This guide explains how to debug Strapi services using browser DevTools and Node.js Inspector.

---

## Quick Start

### 1. Run Tests
```bash
node scripts/test-services.js
```

### 2. Open Browser DevTools
- Press `F12` in Chrome/Edge
- Go to **Network** tab
- Watch API requests in real-time

---

## Method 1: Network Tab Debugging (Easiest)

### Setup
1. **Start Strapi** (if not running):
   ```bash
   npm run develop
   ```

2. **Open Chrome DevTools**:
   - Press `F12`
   - Go to **Network** tab
   - Check "Preserve log"

3. **Run Test Script**:
   ```bash
   node scripts/test-services.js
   ```

### What You Can See
- ✅ **Request Headers**: Authorization, Content-Type, etc.
- ✅ **Request Payload**: POST/PUT data
- ✅ **Response Headers**: Status codes, content types
- ✅ **Response Body**: JSON data, error messages
- ✅ **Timing**: Request duration, latency

### Example Debugging Flow
1. Run test script
2. See failed request in Network tab
3. Click on request → **Headers** tab
4. Check:
   - Request URL (correct endpoint?)
   - Request Method (GET/POST/PUT/DELETE?)
   - Request Headers (Authorization token present?)
   - Request Payload (correct data?)
5. Click **Response** tab:
   - Check status code
   - Read error message
   - Verify response structure

---

## Method 2: Node.js Inspector (Advanced)

### Setup

#### Option A: Start with Debug Script
```bash
node scripts/start-with-debug.js
```

#### Option B: Manual Start
```bash
node --inspect --max-old-space-size=3072 node_modules/@strapi/strapi/bin/strapi.js develop
```

### Connect Browser

1. **Open Chrome/Edge**: Navigate to `chrome://inspect`
2. **Find Node.js process**: Should see "strapi" or "node"
3. **Click "inspect"**: Opens DevTools for Node.js
4. **Set breakpoints**: Click line numbers in source code
5. **Trigger request**: Run test script or make API call
6. **Debug**: Step through code, inspect variables

### VS Code Alternative

1. **Create `.vscode/launch.json`**:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to Strapi",
      "port": 9229,
      "restart": true,
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Launch Strapi with Debug",
      "runtimeExecutable": "node",
      "runtimeArgs": [
        "--inspect",
        "--max-old-space-size=3072"
      ],
      "program": "${workspaceFolder}/node_modules/@strapi/strapi/bin/strapi.js",
      "args": ["develop"],
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

2. **Start Strapi with debug**:
   - Press `F5`
   - Select "Launch Strapi with Debug"
   - Set breakpoints
   - Run tests

---

## Method 3: Console Debugging

### Add Debug Statements

In your service files (`src/api/*/services/*.js`):

```javascript
async function myService(ctx) {
  // Add debugger statement
  debugger; // Execution will pause here if inspector is attached
  
  // Or use console.log
  console.log('🔍 Debug:', {
    params: ctx.params,
    query: ctx.query,
    body: ctx.request.body
  });
  
  // Your code here
}
```

### View Logs

**Terminal Output**:
```bash
npm run develop
# Watch console for debug output
```

**Browser Console**:
- Open DevTools → Console tab
- See `console.log` output from Node.js (if inspector attached)

---

## Method 4: API Testing with Browser Extensions

### Recommended Extensions

1. **REST Client** (VS Code Extension)
   - Create `.http` files
   - Test endpoints directly
   - See responses

2. **Thunder Client** (VS Code Extension)
   - GUI for API testing
   - Save requests
   - View history

3. **Postman** (Browser Extension)
   - Full-featured API testing
   - Collections
   - Environment variables

### Example REST Client File

Create `test-api.http`:
```http
### Health Check
GET http://localhost:1337/_health

### List Customers
GET http://localhost:1337/api/customers
Authorization: Bearer YOUR_TOKEN_HERE

### Create Customer
POST http://localhost:1337/api/customers
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN_HERE

{
  "data": {
    "name": "Test Customer",
    "email": "test@example.com"
  }
}
```

---

## Debugging Common Issues

### Issue 1: 404 Not Found

**Symptoms**: Endpoint returns 404

**Debug Steps**:
1. Check Network tab → Request URL
2. Verify endpoint exists in `src/api/*/routes/*.js`
3. Check if content type is registered in database
4. Verify Strapi is running

**Solution**:
```bash
# Check routes
ls -la src/api/*/routes/

# Check if content type registered
node scripts/inspect-db.js
```

### Issue 2: 401 Unauthorized

**Symptoms**: Endpoint returns 401

**Debug Steps**:
1. Network tab → Request Headers
2. Check if `Authorization: Bearer TOKEN` is present
3. Verify token is valid
4. Check permissions in Admin Panel

**Solution**:
```bash
# Get API token from Admin Panel
# Settings → API Tokens → Create new token

# Or use in test script
STRAPI_API_TOKEN=your-token node scripts/test-services.js
```

### Issue 3: 403 Forbidden

**Symptoms**: Endpoint returns 403

**Debug Steps**:
1. Check permissions in Admin Panel
2. Verify role has access
3. Check custom policies

**Solution**:
1. Admin Panel → Settings → Users & Permissions → Roles
2. Select role (Public/Authenticated)
3. Enable permissions for content type
4. Save

### Issue 4: 500 Internal Server Error

**Symptoms**: Endpoint returns 500

**Debug Steps**:
1. Network tab → Response tab
2. Read error message
3. Check Strapi console logs
4. Set breakpoint in service/controller

**Solution**:
```javascript
// Add error handling
try {
  // Your code
} catch (error) {
  console.error('Error:', error);
  ctx.throw(500, error.message);
}
```

---

## Testing Workflow

### Step-by-Step Debugging Process

1. **Run Test Script**:
   ```bash
   node scripts/test-services.js
   ```

2. **Open Browser DevTools** (F12)

3. **Go to Network Tab**

4. **Identify Failed Request**:
   - Red status code
   - Error in response

5. **Inspect Request**:
   - Click on request
   - Check Headers tab
   - Check Payload tab (if POST/PUT)
   - Check Response tab

6. **Fix Issue**:
   - Update code
   - Restart Strapi
   - Re-run test

7. **Verify Fix**:
   - Check Network tab again
   - Verify status code is 200/201

---

## Advanced Debugging

### Debug Specific Service

Add breakpoint in service file:

```javascript
// src/api/customer/services/customer.js
async function find(ctx) {
  debugger; // Pause here
  
  const { query } = ctx;
  console.log('Query:', query);
  
  // Your code
}
```

### Debug Custom Routes

```javascript
// src/api/customer/routes/custom-customer.js
module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/customers/:id/status',
      handler: 'customer.getStatus',
    },
  ],
};

// In controller
async getStatus(ctx) {
  debugger; // Pause here
  const { id } = ctx.params;
  // Your code
}
```

### Debug Middleware

```javascript
// config/middlewares.js
module.exports = [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: false,
    },
  },
  // Custom middleware
  async (ctx, next) => {
    debugger; // Pause here
    console.log('Request:', ctx.request.url);
    await next();
  },
];
```

---

## Quick Reference

### Test Scripts
```bash
# Run all tests
node scripts/test-services.js

# Test specific endpoint
node scripts/test-services.js http://localhost:1337

# With API token
STRAPI_API_TOKEN=token node scripts/test-services.js
```

### Start with Debug
```bash
# Method 1: Use script
node scripts/start-with-debug.js

# Method 2: Manual
node --inspect node_modules/@strapi/strapi/bin/strapi.js develop
```

### Browser URLs
- **Strapi Admin**: http://localhost:1337/admin
- **API Base**: http://localhost:1337/api
- **Health Check**: http://localhost:1337/_health
- **Node Inspector**: chrome://inspect

### DevTools Shortcuts
- **Open DevTools**: `F12`
- **Network Tab**: `Ctrl+Shift+E` (Windows) / `Cmd+Option+E` (Mac)
- **Console Tab**: `Ctrl+Shift+J` (Windows) / `Cmd+Option+J` (Mac)
- **Clear Console**: `Ctrl+L`

---

## Tips & Best Practices

1. **Always check Network tab first** - Most issues are visible there
2. **Use Preserve log** - Keeps requests after page navigation
3. **Filter requests** - Type "api" to see only API calls
4. **Check timing** - Slow requests indicate performance issues
5. **Save requests** - Right-click → Save as HAR file
6. **Use breakpoints** - Pause execution to inspect variables
7. **Console.log strategically** - Don't overuse, but helpful for quick checks

---

## Troubleshooting

### Inspector Not Connecting
- Check if port 9229 is available
- Verify `--inspect` flag is used
- Try `--inspect-brk` to pause on start

### Network Tab Empty
- Refresh page
- Check "Preserve log" is enabled
- Verify requests are being made

### Breakpoints Not Working
- Verify inspector is connected
- Check source maps are enabled
- Restart Strapi with debug flag

---

**Happy Debugging! 🐛🔍**

