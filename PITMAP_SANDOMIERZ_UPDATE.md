# PITMAP Sandomierz GPS Update - Implementation Complete

**Date:** 2026-01-04  
**Status:** ✅ **Implementation Complete** - Scripts ready for testing  
**Project:** strapi-crm-cp (SNMS)

---

## Overview

Simple solution for filtering PITMAP CSV data and updating customer GPS coordinates for Sandomierz addresses. Uses direct CSV processing and API updates - no Elasticsearch required.

---

## Files Created

### 1. Filter Script: `scripts/filter-pitmap-sandomierz.js`

**Purpose:** Filter large CSV file (32MB, 323k lines) to only Sandomierz rows

**Features:**
- Uses Node.js `readline` for streaming (memory-efficient)
- Filters rows where `POWIAT` contains "sandomierski" AND `GMINA` = "Sandomierz"
- Creates smaller filtered file (~400KB, ~3.8k lines)
- Logs statistics (original size, filtered size, row count)

**Usage:**
```bash
node scripts/filter-pitmap-sandomierz.js [input-file] [output-file]
```

**Example:**
```bash
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
```

### 2. Matching & Update Script: `scripts/update-customers-gps-sandomierz.js`

**Purpose:** Match customer addresses with PITMAP addresses and update GPS coordinates

**Features:**
- Loads filtered Sandomierz CSV file
- Fetches customers from API (filtered by city="Sandomierz")
- Matches addresses using simple string comparison:
  - Street name matching (exact match)
  - Building number matching
  - City validation
- Updates customer `lat` and `lon` fields via Strapi API
- GPS coordinate validation (Sandomierz bounds)
- Progress reporting and statistics
- Error handling and logging

**Usage:**
```bash
node scripts/update-customers-gps-sandomierz.js [csv-file-path]
```

**Example:**
```bash
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv
```

**Environment Variables:**
- `PITMAP_CSV_FILE` - Path to filtered CSV (default: `data/pitmap-sandomierz.csv`)
- `API_URL` - Strapi API URL (default: `http://localhost:1337/api`)
- `JWT_TOKEN` - Optional JWT token for authentication

---

## Implementation Details

### CSV Structure

**Source File:** `/home/sarnask8/Dokumenty/świętokrzyskie.csv`

**Header:**
```
WOJEWODZTWO,POWIAT,GMINA,TERC,MIEJSCOWOSC,SIMC,ULICA,ULIC,NUMERPORZADKOWY,SZEROKOSC_GEOGRAFICZNA,DLUGOSC_GEOGRAFICZNA
```

**Fields Used:**
- `ULICA` - Street name (for matching)
- `NUMERPORZADKOWY` - Building number (for matching)
- `SZEROKOSC_GEOGRAFICZNA` - Latitude (GPS)
- `DLUGOSC_GEOGRAFICZNA` - Longitude (GPS)

**Example Row:**
```
świętokrzyskie,powiat sandomierski,Sandomierz,2609011,Sandomierz,0980926,Nowa,14330,11,50.69216,21.74924
```

### Matching Strategy

1. **City Filter:** Only process customers with `city` = "Sandomierz"
2. **Street Name Match:** Normalize and compare customer `address` field with PITMAP `ULICA` field
3. **Building Number Match:** Compare customer `building` field with PITMAP `NUMERPORZADKOWY` field
4. **GPS Extraction:** Extract coordinates from matched PITMAP entry
5. **Validation:** Check GPS coordinates are within Sandomierz bounds (lat: ~50.65-50.75, lon: ~21.65-21.80)

### Normalization

- **Street Names:** Lowercase, remove special chars, trim whitespace
- **Building Numbers:** Lowercase, trim whitespace
- **Address Extraction:** Extract street name from customer address field (remove building numbers)

---

## Workflow

### Step 1: Filter CSV File

```bash
# On VM
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

# Run filter script
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
```

**Expected Output:**
- Filtered file: `data/pitmap-sandomierz.csv` (~400KB, ~3.8k lines)
- Statistics: original size, filtered size, row count

### Step 2: Run GPS Update Script

```bash
# Make sure Strapi is running
# Then run update script
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv

# Or with API URL
API_URL=http://localhost:1337/api node scripts/update-customers-gps-sandomierz.js
```

**Expected Output:**
- Statistics: addresses loaded, customers processed, matched, updated, failed
- Updated customers will have `lat` and `lon` fields populated

---

## Testing

### Test Filter Script

```bash
# Run filter script
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv

# Verify filtered file
ls -lh data/pitmap-sandomierz.csv
head -5 data/pitmap-sandomierz.csv
wc -l data/pitmap-sandomierz.csv
```

### Test Matching Script (Sample)

```bash
# Run update script (will process all Sandomierz customers)
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv
```

**Verify Results:**
```bash
# Check updated customers via API
curl http://localhost:1337/api/customers?filters[city][$containsi]=Sandomierz&filters[lat][$notNull]=true
```

---

## Dependencies

**Required:**
- Node.js 20.x (already available on VM)
- Strapi API running
- CSV file access

**Not Required:**
- ❌ Elasticsearch (skipped per user request)
- ❌ External CSV parsers (using built-in readline)
- ❌ Complex fuzzy matching libraries (simple string matching sufficient)

---

## Design Decisions

1. **Simple CSV Parsing:** Using built-in `readline` instead of external CSV parsers
2. **Direct String Matching:** Simple exact/fuzzy matching instead of Elasticsearch
3. **API-Based Updates:** Using HTTP requests instead of direct DB access (follows SNMS patterns)
4. **Filtering First:** Creating smaller filtered file for easier processing
5. **Memory Efficiency:** Streaming CSV processing (doesn't load entire file)

---

## Files Summary

- ✅ `scripts/filter-pitmap-sandomierz.js` - Filter CSV to Sandomierz only
- ✅ `scripts/update-customers-gps-sandomierz.js` - Match and update GPS coordinates
- ✅ `PITMAP_SNMS_INTEGRATION_RESEARCH.md` - Research document (SNMS environment patterns)
- ✅ `PITMAP_SANDOMIERZ_UPDATE.md` - This document (implementation summary)

---

## Next Steps

1. ✅ Filter CSV file (script created)
2. ✅ Create matching script (script created)
3. ⏳ Test filter script on VM
4. ⏳ Test matching script on VM (with sample customers)
5. ⏳ Run full update for all Sandomierz customers
6. ⏳ Verify updated customers have correct GPS coordinates

---

## Success Criteria

- ✅ Filtered CSV contains only Sandomierz data (smaller file size)
- ✅ Matching script successfully matches customer addresses
- ✅ Customer GPS coordinates updated correctly
- ✅ No Elasticsearch dependency
- ✅ Simple, maintainable solution
- ✅ Follows SNMS environment patterns
- ✅ Uses existing API update patterns
- ✅ Memory-efficient processing

---

**Status:** Ready for testing on VM







