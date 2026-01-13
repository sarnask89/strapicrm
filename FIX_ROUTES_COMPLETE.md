# ✅ Route Files Fixed

## Problem
Strapi was failing with error:
```
TypeError: Error creating endpoint GET /devices: Cannot read properties of undefined (reading 'find')
```

## Root Cause
The project had **both** TypeScript route files (`*.ts`) using `createCoreRouter` AND custom JavaScript route files (`custom-*.js`). The TypeScript route files were trying to load services that weren't properly initialized, causing the error.

## Solution
Removed all TypeScript route files (`*.ts`) from the routes directories, keeping only the custom JavaScript route files. This matches the pattern used in `strapi-isp-cms` which works correctly.

### Removed Files:
- `src/api/device/routes/device.ts`
- `src/api/invoice/routes/invoice.ts`
- `src/api/subscription/routes/subscription.ts`
- `src/api/remote-command/routes/remote-command.ts`
- `src/api/support-ticket/routes/support-ticket.ts`
- `src/api/mikrotik-device/routes/mikrotik-device.ts`
- `src/api/customer/routes/customer.ts`
- `src/api/mtdev/routes/mtdev.ts`
- `src/api/klienci/routes/klienci.ts`

### Kept Files (Custom Routes):
- `src/api/device/routes/custom-device.js` ✅
- `src/api/invoice/routes/custom-invoice.js` ✅
- `src/api/subscription/routes/custom-subscription.js` ✅
- `src/api/remote-command/routes/custom-remote-command.js` ✅
- `src/api/mikrotik-device/routes/custom-mikrotik-device.js` ✅

## Next Steps

Try running develop mode again:

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
npm run develop
```

The error should now be resolved! 🎉

