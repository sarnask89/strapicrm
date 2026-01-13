# VM Debug Summary

**Date**: $(date)  
**VM**: 10.0.222.219  
**User**: sarnask8

## Current Status

See output from debug commands above for current status.

## Common Debugging Steps

### 1. Check Strapi Status
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
ps aux | grep strapi
```

### 2. Test Endpoints
```bash
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/devices
```

### 3. Check Content Types Registration
- Access admin panel: http://10.0.222.219:1337/admin
- Go to Content-Type Builder
- Check if content types are listed

### 4. Check Logs
```bash
# If using PM2
pm2 logs strapi-crm

# Or check console output if running directly
```

### 5. Import Content Types (if needed)
```bash
# Stop Strapi first
# Then import
cd ~/strapi-crm
npx strapi transfer --from strapi-export
```

## Expected Issues and Solutions

### Issue: All endpoints return 404
**Solution**: Import content types using `strapi transfer`

### Issue: Endpoints return 401/403
**Solution**: Configure permissions in admin panel (Settings → Users & Permissions)

### Issue: Strapi not responding
**Solution**: Check if process is running, restart if needed

