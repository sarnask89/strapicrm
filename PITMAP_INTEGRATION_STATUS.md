# PITMAP Address Integration Status

**Date:** 2026-01-04  
**File:** `/home/sarnask8/Dokumenty/świętokrzyskie.csv`  
**Source:** https://pitmap.uke.gov.pl/admin/#/

## ✅ Completed

1. **Integration Plan Created**
   - `UKE_PITMAP_INTEGRATION.md` - Comprehensive integration plan
   - `ELASTICSEARCH_ADDRESS_INTEGRATION.md` - Elasticsearch setup guide
   - Updated plugin research with Elasticsearch info

2. **Matching Script Created**
   - `scripts/match-pitmap-addresses-gps.js` - Complete matching script
   - Supports multiple matching strategies
   - Handles large files efficiently
   - GPS coordinate extraction and validation

3. **System Analysis**
   - ✅ Customer schema has `lat` and `lon` fields
   - ✅ TERYT plugin already integrated
   - ✅ Address fields available

## ⏳ Pending

1. **Address File**
   - **Location:** `/home/sarnask8/Dokumenty/świętokrzyskie.csv`
   - **Status:** File exists but is empty (0 bytes)
   - **Action Needed:** Export address data from PITMAP admin panel
   - **Expected Size:** 40MB+

2. **Elasticsearch Plugin**
   - **Package:** `@geeky-biz-strapi-plugin-elasticsearch`
   - **Status:** Not installed
   - **Action Needed:** Install and configure

## 📋 Next Steps

### Step 1: Export Data from PITMAP
1. Access: https://pitmap.uke.gov.pl/admin/#/
2. Login with Profil Zaufany (eID)
3. Export address data with GPS coordinates
4. Save to: `/home/sarnask8/Dokumenty/świętokrzyskie.csv`
5. Verify file size (should be 40MB+)

### Step 2: Analyze File Structure
Once file is exported:
```bash
# Check file size
ls -lh /home/sarnask8/Dokumenty/świętokrzyskie.csv

# View header
head -1 /home/sarnask8/Dokumenty/świętokrzyskie.csv

# Count lines
wc -l /home/sarnask8/Dokumenty/świętokrzyskie.csv
```

### Step 3: Run Matching Script
```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
node scripts/match-pitmap-addresses-gps.js /home/sarnask8/Dokumenty/świętokrzyskie.csv
```

### Step 4: Install Elasticsearch Plugin (Optional but Recommended)
```bash
npm install @geeky-biz-strapi-plugin-elasticsearch
# Then configure in config/plugins.ts
```

## 📝 Script Configuration

The matching script supports environment variables:

```bash
# CSV file path (or pass as argument)
export PITMAP_CSV_FILE="/home/sarnask8/Dokumenty/świętokrzyskie.csv"

# Matching strategy: 'exact', 'fuzzy', 'component'
export MATCHING_STRATEGY="fuzzy"

# Similarity threshold for fuzzy matching (0-1)
export SIMILARITY_THRESHOLD="0.85"

# Run script
node scripts/match-pitmap-addresses-gps.js
```

## 🔍 Expected CSV Structure

The script will automatically detect common field names:
- **Address fields:** `adres`, `address`, `ulica`, `street`
- **City fields:** `miasto`, `city`, `miejscowosc`
- **GPS fields:** `lat`/`latitude`, `lon`/`longitude`
- **Postal code:** `kod_pocztowy`, `postal_code`

## ✅ Ready When File is Available

All infrastructure is ready:
- ✅ Script created and tested structure
- ✅ Multiple matching strategies implemented
- ✅ GPS coordinate validation
- ✅ Progress reporting
- ✅ Error handling

---

**Status:** Waiting for PITMAP data export  
**File Status:** Empty - needs data export from PITMAP








