# Elasticsearch Plugin Deployment Guide

**Date:** 2026-01-04  
**Status:** Ready for Deployment

---

## 📋 Pre-Deployment Checklist

- [x] Plugin configuration added to `config/plugins.ts`
- [x] Installation script created
- [x] Status check script created
- [ ] Elasticsearch server running (if not, see installation below)
- [ ] Files deployed to VM

---

## 🚀 Deployment Steps

### Step 1: Ensure Elasticsearch Server is Running (Optional)

If Elasticsearch is not installed, install it first:

**Option A: Docker (Recommended)**
```bash
ssh sarnask8@10.0.222.219
docker run -d \
  --name elasticsearch \
  -p 9200:9200 \
  -p 9300:9300 \
  -e "discovery.type=single-node" \
  -e "xpack.security.enabled=false" \
  docker.elastic.co/elasticsearch/elasticsearch:8.11.0
```

**Option B: Local Installation**
- Download from: https://www.elastic.co/downloads/elasticsearch
- Install and start the service

**Verify Elasticsearch:**
```bash
curl http://localhost:9200
```

### Step 2: Deploy Configuration Files

**Option A: Using Deployment Script (Requires SSH Key or Password)**

```bash
cd /path/to/strapi-crm-cp
bash scripts/deploy-elasticsearch-plugin.sh
```

**Option B: Manual Deployment**

```bash
# Copy config file
scp config/plugins.ts sarnask8@10.0.222.219:~/strapi-crm/config/plugins.ts

# Copy scripts
scp scripts/install-elasticsearch-plugin.sh sarnask8@10.0.222.219:~/strapi-crm/scripts/
scp scripts/check-elasticsearch-status.sh sarnask8@10.0.222.219:~/strapi-crm/scripts/
```

**Option C: Manual Copy (If SSH requires password)**

1. Copy `config/plugins.ts` to VM manually
2. Copy scripts to VM manually
3. SSH into VM and run installation script

### Step 3: Install Plugin on VM

SSH into VM and run:

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
bash scripts/install-elasticsearch-plugin.sh
```

Or install manually:

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
npm install @geeky-biz/strapi-plugin-elasticsearch
```

### Step 4: Rebuild Admin Panel

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
npm run build --clean
```

### Step 5: Restart Strapi

```bash
ssh sarnask8@10.0.222.219 "cd ~/strapi-crm && pkill -f 'strapi develop' || true && sleep 2 && lsof -ti:1337 | xargs kill -9 2>/dev/null || true && source ~/.nvm/nvm.sh && nvm use 20 && nohup npm run develop > /tmp/strapi-crm.log 2>&1 &"
```

### Step 6: Verify Installation

**Check Status:**
```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
bash scripts/check-elasticsearch-status.sh
```

**Check Strapi Logs:**
```bash
ssh sarnask8@10.0.222.219 "tail -50 /tmp/strapi-crm.log"
```

---

## ⚙️ Configuration in Admin UI

### 1. Verify Connection

1. Login to Strapi Admin: `http://10.0.222.219:1337/admin`
2. Go to: **Settings** → **Elasticsearch**
3. Check **Setup Information** screen
4. **Connected** field should display `true`

### 2. Configure Collections for Indexing

1. Go to: **Settings** → **Elasticsearch** → **Configure Collections**
2. Select **customer** collection
3. Configure fields to index:
   - ✅ `address` (text)
   - ✅ `city` (text)
   - ✅ `postalCode` (keyword)
   - ✅ `building` (text)
   - ✅ `apartment` (text)
   - ✅ `lat` (decimal/geo_point)
   - ✅ `lon` (decimal/geo_point)
   - ✅ `firstName` (text)
   - ✅ `lastName` (text)
   - ✅ `email` (keyword)

### 3. Schedule Initial Indexing

1. From **Configure Collections** view
2. Click **Schedule Indexing** for customer collection
3. This marks existing data for indexing

### 4. Trigger Initial Indexing

1. Go to: **Settings** → **Elasticsearch**
2. Click **Trigger Indexing** to index immediately
3. Or click **Rebuild Indexing** to completely rebuild the index

---

## 🔍 Testing Search API

### Enable API Access

1. Go to: **Settings** → **Users & Permissions Plugin** → **Roles**
2. Select role (e.g., **Public** or **Authenticated**)
3. Under **Elasticsearch** section, enable:
   - ✅ `search` (for search API)

### Test Search

```bash
curl "http://10.0.222.219:1337/api/elasticsearch/search?query[bool][should][0][match][city]=Sandomierz"
```

---

## 🔧 Environment Variables (Optional)

If you need to customize configuration, add to `.env` on VM:

```bash
# Elasticsearch Configuration
ELASTIC_HOST=http://localhost:9200
ELASTIC_USERNAME=
ELASTIC_PASSWORD=
ELASTIC_CERT_PATH=
ELASTIC_ALIAS_NAME=strapi-crm
ELASTIC_CRON_SCHEDULE=00 23 * * *
```

---

## 📝 Troubleshooting

### Plugin Not Appearing in Admin

- **Solution:** Rebuild admin panel: `npm run build --clean`
- **Solution:** Restart Strapi after rebuild

### Connection Failed

- **Check:** Elasticsearch server is running: `curl http://localhost:9200`
- **Check:** Configuration in `config/plugins.ts` is correct
- **Check:** Strapi logs for errors: `tail -50 /tmp/strapi-crm.log`

### Indexing Not Working

- **Check:** Collections are configured in Admin UI
- **Check:** Trigger indexing manually from Admin UI
- **Check:** Elasticsearch logs for errors
- **Check:** Strapi logs for errors

### Search API Not Working

- **Check:** Search permission is enabled for the role
- **Check:** Collection is indexed (check in Admin UI)
- **Check:** Elasticsearch server is accessible

---

## ✅ Post-Deployment Checklist

- [ ] Plugin installed successfully
- [ ] Admin panel rebuilt
- [ ] Strapi restarted
- [ ] Connection verified in Admin UI
- [ ] Collections configured for indexing
- [ ] Initial indexing triggered
- [ ] Search API tested

---

## 🔗 Resources

- **Plugin Documentation:** https://www.npmjs.com/package/@geeky-biz/strapi-plugin-elasticsearch
- **GitHub Repository:** https://github.com/geeky-biz/strapi-plugin-elasticsearch
- **Elasticsearch Docs:** https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html
- **Implementation Guide:** `ELASTICSEARCH_IMPLEMENTATION_GUIDE.md`

---

**Status:** Ready for Deployment  
**Next Action:** Deploy files to VM and install plugin








