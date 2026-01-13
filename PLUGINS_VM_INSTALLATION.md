# Strapi Plugins - VM Installation Guide

**Date:** 2026-01-04  
**Target:** VM at 10.0.222.219

## ✅ Configuration Status

- ✅ **Configuration Updated:** `config/plugins.ts` includes Documentation plugin config
- ⏳ **Package Installation:** Needs to be done on VM

---

## 🚀 Installation on VM

### Step 1: Deploy Updated Configuration

The `config/plugins.ts` file has been updated locally. Deploy it to VM:

```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp
sshpass -p '1234qwer' scp config/plugins.ts sarnask8@10.0.222.219:~/strapi-crm/config/
```

### Step 2: Install Documentation Plugin on VM

SSH into VM and install the plugin:

```bash
sshpass -p '1234qwer' ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm install @strapi/plugin-documentation@latest
```

### Step 3: Restart Strapi

```bash
# On VM, restart Strapi
cd ~/strapi-crm
pkill -f 'strapi develop' || true
sleep 2
lsof -ti:1337 | xargs kill -9 2>/dev/null || true
source ~/.nvm/nvm.sh && nvm use 20
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &
```

### Step 4: Verify Installation

Wait for Strapi to start, then verify:

```bash
# Check if Strapi is running
curl -s -o /dev/null -w '%{http_code}' http://localhost:1337/_health

# Access documentation (from your local machine or browser)
# http://10.0.222.219:1337/documentation
```

---

## 📋 Quick Install Script

Or use this one-liner from your local machine:

```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp

# Deploy config
sshpass -p '1234qwer' scp config/plugins.ts sarnask8@10.0.222.219:~/strapi-crm/config/

# Install plugin and restart
sshpass -p '1234qwer' ssh sarnask8@10.0.222.219 "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && npm install @strapi/plugin-documentation@latest && echo '✅ Plugin installed'"
```

---

## ✅ Verification Checklist

After installation:

- [ ] Plugin installed in `package.json` on VM
- [ ] `config/plugins.ts` deployed to VM
- [ ] Strapi restarted successfully
- [ ] Documentation accessible at `/documentation`
- [ ] No errors in Strapi logs
- [ ] API endpoints documented

---

## 🔍 Troubleshooting

### Plugin Not Appearing

1. Check `package.json` on VM has the plugin
2. Verify `config/plugins.ts` syntax
3. Check Strapi logs: `tail -50 /tmp/strapi-crm.log`
4. Ensure Strapi version compatibility (5.33.0)

### Documentation Not Accessible

1. Check Strapi is running: `curl http://localhost:1337/_health`
2. Check port 1337 is accessible
3. Verify plugin is enabled in config
4. Check browser console for errors

---

## 📝 Next Plugins

After Documentation plugin works:

1. **Sentry Plugin** - For production error monitoring
2. **GraphQL Plugin** - If frontend needs GraphQL API

---

**Status:** Configuration Ready - Awaiting VM Installation








