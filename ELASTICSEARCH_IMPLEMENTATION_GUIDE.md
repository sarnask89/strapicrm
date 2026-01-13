# Elasticsearch Plugin Implementation Guide

**Date:** 2026-01-04  
**Plugin:** `@geeky-biz/strapi-plugin-elasticsearch` v0.0.13  
**Strapi Version:** 5.33.0  
**Status:** ✅ Verified and Ready for Installation

---

## 📋 Overview

This guide covers the implementation of Elasticsearch plugin for address search and GPS-based queries in the Strapi CRM system.

### Requirements

1. **Elasticsearch Server:** v8 (recommended) or v7/v9
2. **Strapi Version:** 5.x (5.33.0 confirmed compatible)
3. **Address File:** 40MB+ CSV file with GPS coordinates from PITMAP
4. **Customer Schema:** Has `lat`, `lon`, `address`, `city`, `postalCode` fields

---

## 🚀 Installation Steps

### Step 1: Install Elasticsearch Server (if not installed)

**Option A: Docker (Recommended)**
```bash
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
- Follow installation guide for your OS

**Verify Installation:**
```bash
curl http://localhost:9200
```

### Step 2: Install Plugin on VM

```bash
ssh strapi-vm "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && npm install @geeky-biz/strapi-plugin-elasticsearch"
```

### Step 3: Configure Plugin

Edit `config/plugins.ts`:

```typescript
const path = require('path');

export default ({ env }) => ({
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET'),
    },
  },
  
  'teryt-import': {
    enabled: true,
    resolve: './src/plugins/teryt-import',
  },
  
  'elasticsearch': {
    enabled: true,
    config: {
      indexingCronSchedule: env('ELASTIC_CRON_SCHEDULE', '00 23 * * *'), // Daily at 11 PM
      searchConnector: {
        host: env('ELASTIC_HOST', 'http://localhost:9200'),
        username: env('ELASTIC_USERNAME', ''), // Optional
        password: env('ELASTIC_PASSWORD', ''), // Optional
        certificate: env('ELASTIC_CERT_PATH') 
          ? path.join(__dirname, env('ELASTIC_CERT_PATH')) 
          : undefined, // Optional, for SSL
      },
      indexAliasName: env('ELASTIC_ALIAS_NAME', 'strapi-crm'),
      allowIndexingMetadataFields: false,
    },
  },
});
```

### Step 4: Add Environment Variables (Optional)

Edit `.env` file on VM:

```bash
# Elasticsearch Configuration
ELASTIC_HOST=http://localhost:9200
ELASTIC_USERNAME=
ELASTIC_PASSWORD=
ELASTIC_CERT_PATH=
ELASTIC_ALIAS_NAME=strapi-crm
ELASTIC_CRON_SCHEDULE=00 23 * * *
```

### Step 5: Rebuild Admin Panel

```bash
ssh strapi-vm "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && npm run build --clean"
```

### Step 6: Restart Strapi

```bash
ssh strapi-vm "cd ~/strapi-crm && pkill -f 'strapi develop' || true && sleep 2 && lsof -ti:1337 | xargs kill -9 2>/dev/null || true && source ~/.nvm/nvm.sh && nvm use 20 && nohup npm run develop > /tmp/strapi-crm.log 2>&1 &"
```

---

## ⚙️ Configuration in Admin Panel

### 1. Verify Connection

1. Navigate to: **Settings** → **Elasticsearch**
2. Check **Setup Information** screen
3. **Connected** field should display `true`

### 2. Configure Collections for Indexing

1. Go to **Configure Collections** view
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

**Note:** For GPS coordinates (`lat`/`lon`), you may need to configure them as `geo_point` type in Elasticsearch mapping (this might require custom configuration).

### 3. Schedule Initial Indexing

1. From **Configure Collections** view
2. Click **Schedule Indexing** for customer collection
3. This marks existing data for indexing in the next cron run

### 4. Trigger Initial Indexing

1. Go to **Elasticsearch** plugin main screen
2. Click **Trigger Indexing** to index immediately (don't wait for cron)
3. Or click **Rebuild Indexing** to completely rebuild the index

---

## 🔍 Using Search API

### Basic Search Endpoint

**URL:** `/api/elasticsearch/search`

**Example:**
```bash
GET /api/elasticsearch/search?query[bool][should][0][match][city]=Sandomierz
```

**Response:**
```json
{
  "hits": {
    "total": { "value": 10 },
    "hits": [
      {
        "_id": "1",
        "_source": {
          "address": "ul. Testowa 123",
          "city": "Sandomierz",
          "lat": 50.682,
          "lon": 21.749
        }
      }
    ]
  }
}
```

### Enable API Access

1. Go to: **Settings** → **Users & Permissions Plugin** → **Roles**
2. Select role (e.g., **Public** or **Authenticated**)
3. Under **Elasticsearch** section, enable:
   - ✅ `search` (for search API)

---

## 📊 Address Matching Strategy

### Phase 1: Process PITMAP Address File

1. **Export address data from PITMAP:**
   - Access: https://pitmap.uke.gov.pl/admin/#/
   - Export CSV/Excel with GPS coordinates
   - Expected file: 40MB+ with columns: address, city, postalCode, lat, lon

2. **Analyze file structure:**
   ```javascript
   // scripts/analyze-address-file.js
   const fs = require('fs');
   const csv = require('csv-parser');
   
   // Analyze CSV structure
   // Count records
   // Verify columns
   ```

### Phase 2: Match Addresses with Customers

**Matching Strategies:**

1. **Exact Match:**
   - Full address string comparison
   - Street + City + Postal Code

2. **Fuzzy Match:**
   - Levenshtein distance for address variations
   - Handle typos and abbreviations

3. **GPS-based Match:**
   - Find closest coordinates
   - Radius-based search

**Script Structure:**
```javascript
// scripts/match-addresses-gps.js
async function matchAddressesWithGPS() {
  // 1. Load PITMAP address file (streaming)
  // 2. Parse addresses and GPS coordinates
  // 3. Get all customers from Strapi API
  // 4. Match addresses:
  //    - Try exact match first
  //    - Fallback to fuzzy match
  //    - Use GPS proximity as last resort
  // 5. Update customer records with lat/lon via API
  // 6. Generate matching report
}
```

### Phase 3: Update Customer Records

```javascript
// Update customer with GPS coordinates
PUT /api/customers/{id}
{
  "data": {
    "lat": 50.682,
    "lon": 21.749
  }
}
```

---

## 🎯 GPS-based Search (Future Enhancement)

For geolocation search, you may need to:

1. **Create custom Elasticsearch mapping:**
   - Configure `lat`/`lon` as `geo_point` type
   - Enable geo-distance queries

2. **Extend Search API:**
   - Create custom endpoint: `/api/elasticsearch/geo-search`
   - Implement geo-distance queries
   - Example: Find customers within 5km radius

**Example Geo Query:**
```json
{
  "query": {
    "bool": {
      "must": {
        "match_all": {}
      },
      "filter": {
        "geo_distance": {
          "distance": "5km",
          "location": {
            "lat": 50.682,
            "lon": 21.749
          }
        }
      }
    }
  }
}
```

---

## 📝 Notes

### Current Limitations

1. **Relations Not Supported:** The plugin doesn't yet support indexing relation attributes
2. **Metadata Fields:** By default, `createdAt`, `updatedAt`, etc. are excluded (can be enabled)
3. **Geo Points:** May require custom mapping configuration for GPS coordinates

### Best Practices

1. **Start Small:** Index customer collection first, then expand
2. **Monitor Performance:** Check Elasticsearch logs and Strapi logs
3. **Backup Configuration:** Export indexing configuration from Admin UI
4. **Test Search:** Verify search API works before processing large datasets
5. **Incremental Updates:** Use cron schedule for automatic updates

---

## 🔗 Resources

- **npm Package:** https://www.npmjs.com/package/@geeky-biz/strapi-plugin-elasticsearch
- **GitHub Repository:** https://github.com/geeky-biz/strapi-plugin-elasticsearch
- **Elasticsearch Docs:** https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html
- **Geo Queries:** https://www.elastic.co/guide/en/elasticsearch/reference/current/geo-queries.html
- **UKE PITMAP:** https://pitmap.uke.gov.pl/admin/#/

---

## ✅ Implementation Checklist

- [ ] Install Elasticsearch server
- [ ] Install `@geeky-biz/strapi-plugin-elasticsearch` plugin
- [ ] Configure plugin in `config/plugins.ts`
- [ ] Rebuild admin panel
- [ ] Restart Strapi
- [ ] Verify connection in Admin UI
- [ ] Configure customer collection for indexing
- [ ] Trigger initial indexing
- [ ] Test search API
- [ ] Export PITMAP address data
- [ ] Create address matching script
- [ ] Update customer records with GPS coordinates
- [ ] Verify data accuracy

---

**Status:** Ready for Implementation  
**Next Step:** Install Elasticsearch server and plugin








