# Agent Handoff: PITMAP Address Integration

**Date:** 2026-01-04  
**Status:** Infrastructure Ready - Waiting for Data Export  
**Priority:** Medium

## 🎯 Current Task

Integrate PITMAP address data with GPS coordinates into customer records. Match addresses from a large CSV file (40MB+) and update customer `lat`/`lon` fields.

## ✅ Completed Work

### 1. Research & Planning
- ✅ Researched UKE PITMAP system (https://pitmap.uke.gov.pl/admin/#/)
- ✅ Identified customer schema has `lat` and `lon` fields
- ✅ Confirmed TERYT plugin is already integrated
- ✅ Created integration plan documents:
  - `UKE_PITMAP_INTEGRATION.md`
  - `ELASTICSEARCH_ADDRESS_INTEGRATION.md`
  - `PITMAP_INTEGRATION_STATUS.md`

### 2. Script Development
- ✅ Created matching script: `scripts/match-pitmap-addresses-gps.js`
  - Multiple matching strategies (exact, fuzzy, component-based)
  - Large file streaming support
  - GPS coordinate extraction and validation
  - Progress reporting and error handling
  - Uses Strapi entityService (direct DB access)

### 3. Plugin Research
- ✅ Researched Strapi plugins (documented in `STRAPI_PLUGINS_RESEARCH.md`)
- ✅ Identified Elasticsearch plugin as recommended for address search
- ⏳ Elasticsearch plugin not yet installed (optional)

## 📋 Current Status

### File Status
- **Location:** `/home/sarnask8/Dokumenty/świętokrzyskie.csv`
- **Current Size:** 0 bytes (empty)
- **Expected Size:** 40MB+
- **Status:** File exists but needs data export from PITMAP

### Script Status
- ✅ Script created and tested for structure
- ✅ Strapi initialization pattern verified
- ✅ Ready to run once data file is available

## 🔄 Next Steps

### Step 1: Export Data from PITMAP (User Action Required)

1. Access PITMAP admin panel: https://pitmap.uke.gov.pl/admin/#/
2. Login with Profil Zaufany (eID)
3. Export address data with GPS coordinates for Świętokrzyskie voivodeship
4. Save to: `/home/sarnask8/Dokumenty/świętokrzyskie.csv`
5. Verify file size (should be 40MB+)

### Step 2: Analyze File Structure (Automatic)

Once file is exported, the script will automatically:
- Detect CSV structure
- Identify address and GPS coordinate fields
- Parse header row
- Load addresses into memory

**Manual Analysis (if needed):**
```bash
# Check file size
ls -lh /home/sarnask8/Dokumenty/świętokrzyskie.csv

# View header
head -1 /home/sarnask8/Dokumenty/świętokrzyskie.csv

# Count lines
wc -l /home/sarnask8/Dokumenty/świętokrzyskie.csv

# View first few rows
head -5 /home/sarnask8/Dokumenty/świętokrzyskie.csv
```

### Step 3: Run Matching Script

```bash
# On VM (strapi-crm-cp)
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

# Run the script
node scripts/match-pitmap-addresses-gps.js /home/sarnask8/Dokumenty/świętokrzyskie.csv
```

**Script Configuration Options:**
```bash
# Matching strategy: 'exact', 'fuzzy', 'component'
export MATCHING_STRATEGY="fuzzy"

# Similarity threshold for fuzzy matching (0-1)
export SIMILARITY_THRESHOLD="0.85"

# Run script
node scripts/match-pitmap-addresses-gps.js /home/sarnask8/Dokumenty/świętokrzyskie.csv
```

### Step 4: Verify Results

After script completes, verify:
1. Check statistics output (match rate, updated records)
2. Query sample customers to verify GPS coordinates:
   ```bash
   # Via Strapi API (when running)
   curl http://localhost:1337/api/customers?filters[lat][$notNull]=true&pagination[limit]=10
   ```
3. Check for errors in script output
4. Review unmatched addresses for pattern issues

### Step 5: Optional - Install Elasticsearch Plugin

For advanced address search capabilities:

```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm install @geeky-biz-strapi-plugin-elasticsearch
```

Then configure in `config/plugins.ts` (see `ELASTICSEARCH_ADDRESS_INTEGRATION.md`).

## 📁 Key Files

### Scripts
- `scripts/match-pitmap-addresses-gps.js` - Main matching script
- `scripts/update-customers-default-city-api.js` - Reference script (API-based updates)

### Documentation
- `PITMAP_INTEGRATION_STATUS.md` - Current status
- `UKE_PITMAP_INTEGRATION.md` - Integration plan
- `ELASTICSEARCH_ADDRESS_INTEGRATION.md` - Elasticsearch setup
- `STRAPI_PLUGINS_RESEARCH.md` - Plugin research

### Schema Files
- `src/api/customer/content-types/customer/schema.json` - Customer schema (has `lat`, `lon` fields)

## 🔧 Technical Details

### Customer Schema
- `lat` (decimal) - Latitude
- `lon` (decimal) - Longitude
- `address` (string) - Full address for matching
- `city` (string) - City name
- `postalCode` (string) - Postal code
- `location_district` (relation) - TERYT district
- `location_city` (relation) - TERYT city

### Matching Strategies

1. **Exact Match** - Exact string match after normalization
2. **Fuzzy Match** - Levenshtein distance similarity (default: 85% threshold)
3. **Component Match** - Match by city/postal code only

### GPS Coordinate Validation
- Latitude: 49-55 (Poland bounds)
- Longitude: 14-25 (Poland bounds)
- Invalid coordinates are skipped

### Script Features
- Streaming CSV parser (handles large files)
- Progress reporting (every 100 customers)
- Error handling with detailed logging
- Statistics summary at completion
- Supports multiple CSV field name variations

## ⚠️ Known Issues & Considerations

1. **File Currently Empty**
   - Script cannot run until file is exported
   - File location confirmed: `/home/sarnask8/Dokumenty/świętokrzyskie.csv`

2. **CSV Field Names**
   - Script auto-detects common field names
   - May need adjustment if PITMAP uses unusual field names
   - Common names: `adres`, `address`, `lat`, `latitude`, `lon`, `longitude`

3. **Matching Accuracy**
   - Fuzzy matching threshold may need tuning
   - Start with 0.85, adjust based on results
   - May need to refine matching logic after seeing actual data

4. **Performance**
   - Script loads all addresses into memory (fine for 40MB file)
   - Processes customers in batches
   - For very large datasets, consider indexing/Elasticsearch

5. **Strapi Running Status**
   - Script uses entityService (direct DB access)
   - Strapi does NOT need to be running for this script
   - Script initializes its own Strapi instance

## 🚀 Quick Start for Next Agent

1. **Check file status:**
   ```bash
   ls -lh /home/sarnask8/Dokumenty/świętokrzyskie.csv
   ```

2. **If file is empty:**
   - Wait for user to export from PITMAP
   - Or ask user for file location

3. **If file exists and has data:**
   ```bash
   cd ~/strapi-crm
   source ~/.nvm/nvm.sh && nvm use 20
   node scripts/match-pitmap-addresses-gps.js /home/sarnask8/Dokumenty/świętokrzyskie.csv
   ```

4. **Review output and adjust if needed:**
   - Check match rate
   - Review unmatched addresses
   - Adjust similarity threshold if needed
   - Re-run if necessary

## 📞 Related Tasks

- TERYT data integration (already complete)
- Customer default city update (completed - sets Sandomierz/Sandomierski)
- Elasticsearch plugin installation (optional, pending)

## 🔗 Useful Commands

```bash
# Check Strapi status
ssh strapi-vm "curl -s -o /dev/null -w '%{http_code}' http://localhost:1337/_health"

# View customer with GPS
curl "http://localhost:1337/api/customers?filters[lat][$notNull]=true&pagination[limit]=5" | jq

# Count customers with GPS
curl "http://localhost:1337/api/customers?filters[lat][$notNull]=true" | jq '.meta.pagination.total'

# Run script on VM
ssh strapi-vm "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/match-pitmap-addresses-gps.js /home/sarnask8/Dokumenty/świętokrzyskie.csv"
```

---

**Last Updated:** 2026-01-04  
**Next Action:** Export data from PITMAP or verify file availability  
**Status:** ✅ Ready to proceed once data file is available

