# Quick Start: Test & Debug Strapi Services

## 🚀 Quick Commands

### Run Tests
```bash
# Test local Strapi
npm run test

# Test VM Strapi
npm run test:vm

# Test with custom URL
node scripts/test-services.js http://localhost:1337
```

### Start with Debugging
```bash
# Start Strapi with Node.js Inspector
npm run debug

# Then open: chrome://inspect
```

### Browser Debugging
1. **Start Strapi**: `npm run develop`
2. **Open Browser**: Press `F12` → Network tab
3. **Run Tests**: `npm run test`
4. **Watch Requests**: Click on requests to see details

---

## 📋 Step-by-Step Testing

### 1. Check Strapi is Running
```bash
# Local
curl http://localhost:1337/_health

# VM
ssh strapi-vm "curl -s http://localhost:1337/_health"
```

### 2. Run Test Suite
```bash
npm run test
```

### 3. View Results
- ✅ Green = Passed
- ⚠️ Yellow = Warning (needs auth/permissions)
- ❌ Red = Failed

---

## 🐛 Debugging Methods

### Method 1: Network Tab (Easiest)
1. Open Chrome DevTools (`F12`)
2. Go to **Network** tab
3. Run `npm run test`
4. Click on failed requests
5. Check **Headers** and **Response** tabs

### Method 2: Node.js Inspector
1. Start: `npm run debug`
2. Open: `chrome://inspect`
3. Click "inspect" on Node.js process
4. Set breakpoints in code
5. Run tests or make API calls

### Method 3: VS Code Debugger
1. Press `F5`
2. Select "Launch Strapi with Debug"
3. Set breakpoints
4. Run tests

---

## 📝 Test Scripts Available

| Script | Command | Description |
|--------|---------|-------------|
| `test-services.js` | `npm run test` | Comprehensive API test suite |
| `test-all-api-endpoints.js` | `node scripts/test-all-api-endpoints.js` | Full endpoint testing |
| `start-with-debug.js` | `npm run debug` | Start with Node.js Inspector |

---

## 🔍 What Gets Tested

1. **Health Check** - Strapi is running
2. **CRUD Endpoints** - All content types
3. **Custom Endpoints** - Custom routes
4. **Authentication** - Token validation
5. **Permissions** - Access control

---

## ⚡ Quick Troubleshooting

### Tests Fail with "Not Running"
```bash
# Start Strapi first
npm run develop
```

### 404 Errors
- Content types not registered
- Import via admin panel

### 401/403 Errors
- Normal for protected routes
- Configure permissions in admin panel

### Can't Connect to Inspector
- Check port 9229 is available
- Verify `--inspect` flag is used

---

## 📚 Full Documentation

- **Browser Debugging**: `BROWSER_DEBUGGING_GUIDE.md`
- **Test Scripts**: `scripts/test-services.js`
- **Debug Script**: `scripts/start-with-debug.js`

---

**Ready to test!** Run `npm run test` to get started. 🧪



