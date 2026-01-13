# Memory Fix for Strapi Build/Run

## Issue
JavaScript heap out of memory error when building or running Strapi on VM.

## Root Causes

1. **Node.js Version Mismatch**: VM was using Node.js v12.4.0, but Strapi 5 requires Node >= 20.0.0
2. **Memory Limit**: Node.js default heap size (typically ~1.4GB) is insufficient for Strapi builds

## Solution Applied

### 1. Updated package.json Scripts
Added `NODE_OPTIONS='--max-old-space-size=2048'` to all scripts to increase heap size to 2GB:
- `build`: 2GB heap
- `develop`: 2GB heap  
- `start`: 2GB heap
- Added `build:production` and `start:production` with 3GB heap for production builds

### 2. Node.js Version Fix Required

**CRITICAL**: You must use Node.js 20.x on the VM. Check current version and switch:

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm

# Check Node version
node --version

# If using NVM, switch to Node 20
source ~/.nvm/nvm.sh
nvm use 20
# Or install if not available
# nvm install 20
# nvm use 20

# Verify
node --version  # Should show v20.x.x
```

### 3. Alternative: Set Node Version in .nvmrc

Create `.nvmrc` file in project root:
```bash
echo "20" > ~/strapi-crm/.nvmrc
```

Then automatically use correct version:
```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use  # Will read .nvmrc
```

## Usage After Fix

### Development Mode:
```bash
cd ~/strapi-crm
npm run develop  # Uses 2GB heap
```

### Build:
```bash
cd ~/strapi-crm
npm run build  # Uses 2GB heap
```

### Production Build (if still fails):
```bash
npm run build:production  # Uses 3GB heap
```

## Verification

After fixing Node version and deploying updated package.json:

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
node --version  # Should be v20.x.x
npm run build
```

## Additional Notes

- VM has 2.8GB RAM total, so 2GB heap should work
- If build still fails, try 3GB (build:production)
- Consider using swap if memory is still tight
- Monitor memory usage: `free -h` and `top`

## Troubleshooting

If still getting memory errors:

1. **Clear node_modules and rebuild**:
   ```bash
   rm -rf node_modules .cache dist
   npm install
   npm run build
   ```

2. **Increase swap space** (if needed):
   ```bash
   sudo fallocate -l 2G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   ```

3. **Use production build with more memory**:
   ```bash
   npm run build:production
   ```













