# Action Items - Next Steps

## ✅ Completed
- [x] Fixed locale prefixes in all pages
- [x] Created routing files for devices/new and invoices/new
- [x] Created comprehensive testing guide
- [x] Created LMS comparison document
- [x] Created deployment script

## 🔄 Next Steps (In Order)

### Step 1: Deploy Files to VM
**Action:** Run the deployment script
```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp
./deploy-frontend-fixes.sh
```

**OR** manually deploy using SCP commands (see `NEXT_STEPS_DEPLOY.md`)

### Step 2: Restart Services on VM
**Action:** SSH into VM and restart services

**Backend:**
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
pkill -f 'strapi develop' || true
sleep 2
lsof -ti:1337 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &
```

**Frontend:**
```bash
cd ~/strapi-crm/snms-frontend/snms-cmr
pkill -f 'vite\|next' || true
sleep 2
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
rm -rf .next
nohup npm run dev > /tmp/strapi-frontend.log 2>&1 &
```

### Step 3: Verify Services Started
**Action:** Check service status
```bash
# Wait 30 seconds for backend
sleep 30
curl -s http://localhost:1337/_health

# Wait 60 seconds for frontend  
sleep 60
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000

# Check logs
tail -50 /tmp/strapi-crm.log
tail -50 /tmp/strapi-frontend.log
```

### Step 4: Test Frontend in Browser
**Action:** Open browser and test

**URL:** `http://10.0.222.219:3000/pl`

**Critical Tests:**
1. Navigate to `/pl/devices/new` - Should show form (was 404)
2. Navigate to `/pl/invoices/new` - Should show form (was 404)
3. Navigate to `/pl/devices` - Verify customer column visible
4. Navigate to `/pl/tickets/new` - Verify customer names correct
5. Test all navigation links - Verify locale prefixes work

See `COMPLETE_TEST_AND_RESTART_GUIDE.md` for full checklist.

### Step 5: Document Results
**Action:** Create testing results document

Document:
- Which pages work correctly
- Which pages have issues
- Any new errors found
- Comparison to expected behavior

## 📋 Files Created

1. **deploy-frontend-fixes.sh** - Deployment script
2. **NEXT_STEPS_DEPLOY.md** - Detailed deployment instructions
3. **COMPLETE_TEST_AND_RESTART_GUIDE.md** - Complete testing guide
4. **SERVICE_RESTART_AND_TEST_SUMMARY.md** - Summary of changes
5. **LOCALE_PREFIX_FIXES_COMPLETE.md** - Locale prefix fixes documentation
6. **ACTION_ITEMS.md** - This file

## 🎯 Current Status

- **Code:** ✅ All fixes complete
- **Files:** ✅ Ready for deployment
- **Deployment:** ⏳ Waiting to deploy
- **Services:** ⏳ Waiting to restart
- **Testing:** ⏳ Waiting for browser testing

## 📝 Notes

- SSH password: `1234qwer`
- Services need 30-60 seconds to start
- Clear Next.js cache (`.next` folder) when restarting
- Test in browser after services start
- Document any issues found








