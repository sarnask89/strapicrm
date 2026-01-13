# API and Roles Fix Summary

## Issues Found and Fixed

### 1. Missing Authentication on Custom Routes
**Problem**: All custom API routes had empty `policies: []` arrays, making them publicly accessible without authentication.

**Fixed Routes**:
- `/api/mikrotik-devices/:id/*` - 6 endpoints
- `/api/devices/:id/*` - 3 endpoints  
- `/api/invoices/*` - 3 endpoints
- `/api/subscriptions/:id/*` - 3 endpoints
- `/api/remote-commands/:id/execute` - 1 endpoint

### 2. Created Authentication Policies

Created custom policies in `src/policies/`:

#### `is-authenticated.js`
- Checks if user is authenticated
- Verifies JWT token from Authorization header if user not in context
- Returns 401 Unauthorized if no valid authentication found
- Usage: `policies.is-authenticated`

#### `is-admin.js`
- Checks if user has admin role
- Returns 403 Forbidden if user is not admin
- Usage: `policies.is-admin`

#### `is-owner-or-admin.js`
- Checks if user owns the resource or is an admin
- Supports configurable model and field for ownership check
- Usage: `policies.is-owner-or-admin` with config

### 3. Updated Route Configurations

All custom routes now require authentication:

```javascript
config: {
  policies: ['policies.is-authenticated'],
  middlewares: [],
}
```

## Next Steps for VM Deployment

1. **Copy fixed files to VM**:
   ```bash
   scp -r strapi-crm-cp/src/policies sarnask8@10.0.222.219:~/strapi-crm/src/
   scp strapi-crm-cp/src/api/*/routes/*.js sarnask8@10.0.222.219:~/strapi-crm/src/api/*/routes/
   ```

2. **Restart Strapi** on VM:
   ```bash
   ssh sarnask8@10.0.222.219
   cd ~/strapi-crm
   npm run build
   pm2 restart strapi || npm run develop
   ```

3. **Configure Roles and Permissions** in Strapi Admin:
   - Go to Settings → Users & Permissions Plugin → Roles
   - Configure Public role (if needed for public endpoints)
   - Configure Authenticated role with appropriate permissions
   - Create custom roles (Technician, Billing Manager, etc.) as needed

## Files Modified

### Created:
- `src/policies/is-authenticated.js`
- `src/policies/is-admin.js`
- `src/policies/is-owner-or-admin.js`

### Updated:
- `src/api/mikrotik-device/routes/custom-mikrotik-device.js`
- `src/api/device/routes/custom-device.js`
- `src/api/invoice/routes/custom-invoice.js`
- `src/api/subscription/routes/custom-subscription.js`
- `src/api/remote-command/routes/custom-remote-command.js`

## Testing Recommendations

After deployment, test API endpoints:

1. **Unauthenticated requests** should return 401:
   ```bash
   curl http://10.0.222.219:1337/api/mikrotik-devices/1/bridge-hosts
   ```

2. **Authenticated requests** with valid JWT should work:
   ```bash
   curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     http://10.0.222.219:1337/api/mikrotik-devices/1/bridge-hosts
   ```

3. **Admin-only endpoints** should return 403 for non-admin users

## Notes

- Policies check `policyContext.state.user` which is populated by Strapi's authentication middleware
- Ensure users-permissions plugin is properly configured
- Consider adding more granular permissions based on user roles
- Some endpoints might need `is-admin` or `is-owner-or-admin` instead of just `is-authenticated`

