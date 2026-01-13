# Quick Start - Run Develop Mode on VM

## Option 1: Run Script on VM

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
chmod +x START_DEVELOP.sh
./START_DEVELOP.sh
```

## Option 2: Manual Commands

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20

# Install dependencies (if needed)
npm install

# Start in develop mode
npm run develop
```

## Option 3: Run in Background

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &
```

## Check Status

```bash
# Check if running
ssh sarnask8@10.0.222.219 "ps aux | grep strapi | grep -v grep"

# Check logs
ssh sarnask8@10.0.222.219 "tail -f /tmp/strapi-crm.log"

# Test API
curl http://10.0.222.219:1337/api
```

## Access

- **Admin Panel**: http://10.0.222.219:1337/admin
- **API**: http://10.0.222.219:1337/api

