# Deploy Now - Manual Instructions

## Quick Deploy Commands

Since SSH requires password authentication, run these commands manually (password: `1234qwer`):

### Option 1: Copy-Paste All Commands at Once

```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp

# Deploy locale prefix fixes
scp snms-frontend/snms-cmr/src/app/\[locale\]/devices/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/devices/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/subscriptions/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/subscriptions/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/invoices/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/tickets/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/tickets/page.tsx

# Create directories for new pages
ssh sarnask8@10.0.222.219 "mkdir -p ~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/devices/new"
ssh sarnask8@10.0.222.219 "mkdir -p ~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new"

# Deploy new routing files
scp snms-frontend/snms-cmr/src/app/\[locale\]/devices/new/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/devices/new/page.tsx
scp snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new/page.tsx sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new/page.tsx

echo "✅ Files deployed! Now restart services on VM."
```

### Option 2: Use rsync (if available)

```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp

# Sync all frontend files
rsync -avz --progress snms-frontend/snms-cmr/src/app/\[locale\]/ sarnask8@10.0.222.219:~/strapi-crm/snms-frontend/snms-cmr/src/app/\[locale\]/
```

## After Deployment - Restart Services

SSH into VM and run:

```bash
ssh sarnask8@10.0.222.219

# Restart Backend
cd ~/strapi-crm
pkill -f 'strapi develop' || true
sleep 2
lsof -ti:1337 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &

# Wait a moment
sleep 5

# Restart Frontend
cd ~/strapi-crm/snms-frontend/snms-cmr
pkill -f 'vite\|next' || true
sleep 2
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh
nvm use 20
rm -rf .next
nohup npm run dev > /tmp/strapi-frontend.log 2>&1 &

echo "Services restarting... Wait 60 seconds then test at http://10.0.222.219:3000/pl"
```

## Quick Test

After services restart (wait 60 seconds):

```bash
# Test backend
curl -s http://10.0.222.219:1337/_health

# Test frontend
curl -s -o /dev/null -w "%{http_code}" http://10.0.222.219:3000
```

Then open in browser: `http://10.0.222.219:3000/pl`








