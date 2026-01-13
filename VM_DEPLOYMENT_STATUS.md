# VM Deployment Status - Test & Debug Scripts

## ✅ Deployment Complete

### Files Deployed to VM

**Scripts:**
- ✅ `scripts/test-services.js` - Already on VM (verified)
- ✅ `scripts/start-with-debug.js` - Already on VM (verified)
- ✅ `package.json` - Updated with test/debug scripts

**Documentation:**
- ✅ `BROWSER_DEBUGGING_GUIDE.md` - Deployed
- ✅ `TEST_DEBUG_QUICK_START.md` - Deployed
- ✅ `TEST_DEBUG_SETUP_COMPLETE.md` - Deployed

### VM Location
- **Path**: `~/strapi-crm` or `/home/sarnask8/strapi-crm`
- **Host**: `10.0.222.219`
- **User**: `sarnask8`

---

## 🚀 Usage on VM

### Run Tests
```bash
ssh strapi-vm
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run test
```

### Start with Debug
```bash
ssh strapi-vm
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run debug
# Then open: chrome://inspect
```

### Test VM Strapi
```bash
ssh strapi-vm
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run test:vm
```

---

## 📋 Verification

### Check Files on VM
```bash
ssh strapi-vm "cd ~/strapi-crm && ls -la scripts/test-services.js scripts/start-with-debug.js"
```

### Check package.json
```bash
ssh strapi-vm "cd ~/strapi-crm && grep -A 2 'test\|debug' package.json"
```

### Run Test
```bash
ssh strapi-vm "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && npm run test"
```

---

## 🔧 Deployment Script

Use `DEPLOY_TEST_DEBUG_TO_VM.ps1` to deploy:
```powershell
.\DEPLOY_TEST_DEBUG_TO_VM.ps1
```

---

**Status**: ✅ All files deployed and ready to use on VM!



