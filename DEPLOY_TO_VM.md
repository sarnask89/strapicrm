# 🚀 Deployment Guide - strapi-crm to VM 10.0.222.219

## VM Credentials
- **IP**: 10.0.222.219
- **User**: sarnask8
- **Password**: 1234qwer
- **Path**: ~/strapi-crm

## Quick Start

### Step 1: Sync Files from Windows (PowerShell)

```powershell
# Navigate to project directory
cd C:\Users\xxx\copilotpy\strapi-crm-cp

# Run sync script
.\SYNC_TO_VM.ps1
```

This will sync:
- `src/` directory (all source code)
- `config/` directory (configuration files)
- `public/` directory (public assets)
- `package.json` and `package-lock.json`
- `tsconfig.json`
- Deployment scripts

### Step 2: Connect to VM and Deploy

```bash
# Connect to VM
ssh sarnask8@10.0.222.219
# Password: 1234qwer

# Navigate to project
cd ~/strapi-crm

# Run one-command deployment
chmod +x VM_ONE_COMMAND.sh
./VM_ONE_COMMAND.sh
```

## What the Deployment Script Does

1. ✅ Checks and installs Node.js 20.x (if needed)
2. ✅ Installs npm dependencies
3. ✅ Sets up `.env` file (if missing)
4. ✅ Builds the project
5. ✅ Installs and configures PM2
6. ✅ Starts/restarts the application with PM2
7. ✅ Configures Nginx reverse proxy (if available)

## Manual Steps (if needed)

### Generate Secrets

If `.env` needs secrets generated:

```bash
# Generate APP_KEYS (run 4 times)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Generate other secrets
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Update `.env` with generated values:
- `APP_KEYS` (4 comma-separated values)
- `API_TOKEN_SALT`
- `ADMIN_JWT_SECRET`
- `TRANSFER_TOKEN_SALT`
- `JWT_SECRET`

### Configure Database

The project uses SQLite by default. If you need to change:

```bash
nano .env
```

Update:
```env
DATABASE_CLIENT=sqlite
DATABASE_FILENAME=.tmp/data.db
```

## Access the Application

- **Admin Panel**: http://10.0.222.219:1337/admin
- **API**: http://10.0.222.219:1337/api

## Management Commands

```bash
# Check status
pm2 status

# View logs
pm2 logs strapi-crm

# Restart
pm2 restart strapi-crm

# Stop
pm2 stop strapi-crm

# View real-time logs
pm2 logs strapi-crm --lines 50
```

## Troubleshooting

### Port Already in Use

```bash
# Check what's using port 1337
sudo lsof -i :1337

# Kill process if needed
sudo kill -9 <PID>
```

### PM2 Issues

```bash
# Delete and restart
pm2 delete strapi-crm
pm2 start npm --name "strapi-crm" -- start
pm2 save
```

### Build Issues

```bash
# Clear and rebuild
rm -rf dist .tmp
npm run build
```

### Database Issues

```bash
# Check database file
ls -la .tmp/data.db

# If corrupted, backup and recreate
cp .tmp/data.db .tmp/data.db.backup
rm .tmp/data.db
npm run develop  # This will create new database
```

## Next Steps After Deployment

1. Access http://10.0.222.219:1337/admin
2. Create admin account (first time only)
3. Configure roles and permissions in Admin Panel
4. Test API endpoints
5. Import data if needed (Settings → Import & Export)

## File Structure on VM

```
~/strapi-crm/
├── src/              # Source code
├── config/           # Configuration
├── public/           # Public assets
├── dist/             # Built files (generated)
├── .tmp/             # Temporary files, database
├── node_modules/     # Dependencies
├── package.json
├── .env              # Environment variables
├── VM_DEPLOY.sh      # Deployment script
└── VM_ONE_COMMAND.sh # One-command deployment
```

