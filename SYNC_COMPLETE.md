# ✅ Sync Complete - Ready to Deploy

## Files Synced to VM 10.0.222.219

All files have been successfully synced to:
- **VM**: sarnask8@10.0.222.219
- **Path**: ~/strapi-crm

### Synced Items:
- ✅ `src/` - Source code directory
- ✅ `config/` - Configuration files
- ✅ `public/` - Public assets
- ✅ `package.json` - Dependencies
- ✅ `package-lock.json` - Lock file
- ✅ `tsconfig.json` - TypeScript config
- ✅ `VM_DEPLOY.sh` - Deployment script
- ✅ `VM_ONE_COMMAND.sh` - One-command deployment
- ✅ `VM_NGINX.conf` - Nginx configuration

## Next Steps on VM

### 1. Connect to VM

```bash
ssh sarnask8@10.0.222.219
# Password: 1234qwer
```

### 2. Navigate to Project

```bash
cd ~/strapi-crm
```

### 3. Run Deployment

```bash
# Make scripts executable
chmod +x VM_ONE_COMMAND.sh VM_DEPLOY.sh

# Run one-command deployment
./VM_ONE_COMMAND.sh
```

## What Happens During Deployment

1. ✅ Checks and installs Node.js 20.x (if needed)
2. ✅ Installs npm dependencies
3. ✅ Sets up `.env` file (if missing)
4. ✅ Builds the project
5. ✅ Installs and configures PM2
6. ✅ Starts the application with PM2
7. ✅ Configures Nginx (if available)

## After Deployment

### Access the Application

- **Admin Panel**: http://10.0.222.219:1337/admin
- **API**: http://10.0.222.219:1337/api

### Management Commands

```bash
# Check status
pm2 status

# View logs
pm2 logs strapi-crm

# Restart
pm2 restart strapi-crm

# Stop
pm2 stop strapi-crm
```

## Troubleshooting

### If secrets need to be generated:

```bash
# Generate APP_KEYS (run 4 times, save each output)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Generate other secrets
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Then update `.env` with the generated values.

### If build fails:

```bash
# Clear and rebuild
rm -rf dist .tmp
npm run build
```

### If port is in use:

```bash
# Check what's using port 1337
sudo lsof -i :1337

# Kill if needed
sudo kill -9 <PID>
```

## Full Documentation

See `DEPLOY_TO_VM.md` for complete deployment guide.

