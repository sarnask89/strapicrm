# PITMAP Integration Research - SNMS Environment

**Date:** 2026-01-04  
**Project:** strapi-crm-cp (SNMS - Strapi Network Management System)  
**Purpose:** Research best practices for PITMAP GPS coordinate integration

---

## SNMS Environment Overview

### System Architecture

**Backend:**
- Strapi 5.33.0 (CMS/API)
- Node.js 20.x (required)
- SQLite (default) or PostgreSQL
- Content Types: Customer, Device, Invoice, Subscription, etc.

**Frontend:**
- React 18.2.0 (snms-frontend)
- Next.js with internationalization (locale: /pl)

**Key Integrations:**
- TERYT Dictionary (TERC, SIMC, ULIC codes)
- UKE Reporting (Polish regulator)
- Address Dictionaries Service
- Network Management (MikroTik, DASAN)

### Existing Patterns in SNMS

#### 1. CSV Processing Patterns

**Pattern Found:** `scripts/match-pitmap-addresses-gps.js`
- Uses Node.js `readline` for streaming large CSV files
- Memory-efficient (doesn't load entire file)
- Processes line-by-line with progress reporting
- CSV parsing: Simple split-based parsing (works for standard CSV)

**Example Pattern:**
```javascript
const readline = require('readline');
const fs = require('fs');

const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
const rl = readline.createInterface({
  input: fileStream,
  crlfDelay: Infinity,
});

let header = null;
for await (const line of rl) {
  if (!header) {
    header = line.split(',').map(h => h.trim());
    continue;
  }
  const values = line.split(',').map(v => v.trim());
  // Process row...
}
```

#### 2. API-Based Update Scripts

**Pattern Found:** `scripts/update-customers-default-city-api.js`
- Uses HTTP requests to Strapi API (no direct DB access)
- Handles authentication (JWT token)
- Pagination support for large datasets
- Error handling and logging
- Progress reporting

**Example Pattern:**
```javascript
const http = require('http');
const API_URL = process.env.API_URL || 'http://localhost:1337/api';

function makeRequest(method, endpoint, data = null) {
  return new Promise((resolve, reject) => {
    // HTTP request implementation
  });
}

// Fetch customers with pagination
const response = await makeRequest('GET', `/customers?pagination[page]=${page}&pagination[pageSize]=${pageSize}`);

// Update customer
await makeRequest('PUT', `/customers/${customerId}`, { lat: gps.lat, lon: gps.lon });
```

#### 3. Address Matching Patterns

**Existing Address Structure:**
- Customer has: `address` (text), `city` (string), `building` (string), `postalCode` (string)
- Customer has: `lat` (decimal), `lon` (decimal) - GPS coordinates
- Customer has: `location_district` (relation), `location_city` (relation) - TERYT relations
- Default values: city="Sandomierz", district="Sandomierski"

**Matching Strategy:**
1. Filter by city (customer.city = "Sandomierz")
2. Normalize street names (lowercase, remove diacritics, trim)
3. Match street name (PITMAP ULICA vs customer address)
4. Match building number (PITMAP NUMERPORZADKOWY vs customer building)
5. Extract GPS coordinates from matched PITMAP entry

---

## Best Practices for PITMAP Integration

### 1. CSV Filtering Approach

**Recommendation:** Filter large CSV to smaller file first
- Original: 32MB, 323k lines (all Świętokrzyskie)
- Filtered: ~400KB, ~3.8k lines (only Sandomierz)
- Benefits:
  - Faster processing
  - Lower memory usage
  - Easier debugging
  - Simpler script logic

**Implementation:**
- Use Node.js `readline` for streaming (memory efficient)
- Filter rows where: `POWIAT` contains "sandomierski" AND `GMINA` = "Sandomierz"
- Write filtered rows to new CSV file
- Process filtered file in matching script

### 2. Simple Matching (No Elasticsearch)

**Recommendation:** Use simple string matching
- No external dependencies needed
- Faster for small datasets (3.8k addresses)
- Easier to debug and maintain
- Sufficient accuracy for address matching

**Matching Logic:**
1. Normalize strings (lowercase, remove special chars, trim)
2. Extract street name from customer address field
3. Compare with PITMAP ULICA field
4. Compare building numbers
5. Use similarity threshold for fuzzy matching (optional)

### 3. GPS Coordinate Updates

**Pattern:** Update via Strapi API
- Use existing API update pattern
- Update `lat` and `lon` fields only
- Handle errors gracefully
- Log updates for verification

**Validation:**
- Check GPS bounds for Poland (lat: 49-55, lon: 14-25)
- Sandomierz bounds (approx): lat: 50.65-50.75, lon: 21.65-21.80
- Validate coordinate format (decimal numbers)

### 4. Script Structure

**Recommended Structure:**
1. **filter-pitmap-sandomierz.js** - Filter CSV file
   - Input: Full CSV file
   - Output: Filtered CSV file (Sandomierz only)
   - Log statistics

2. **update-customers-gps-sandomierz.js** - Match and update
   - Load filtered CSV
   - Fetch customers (filter by city="Sandomierz")
   - Match addresses
   - Update GPS coordinates via API
   - Generate statistics report

---

## CSV File Structure

**Source:** `/home/sarnask8/Dokumenty/świętokrzyskie.csv`

**Header:**
```
WOJEWODZTWO,POWIAT,GMINA,TERC,MIEJSCOWOSC,SIMC,ULICA,ULIC,NUMERPORZADKOWY,SZEROKOSC_GEOGRAFICZNA,DLUGOSC_GEOGRAFICZNA
```

**Fields:**
- `WOJEWODZTWO` - Voivodeship (świętokrzyskie)
- `POWIAT` - County (powiat sandomierski)
- `GMINA` - Municipality (Sandomierz)
- `TERC` - TERC code (2609011)
- `MIEJSCOWOSC` - Locality (Sandomierz)
- `SIMC` - SIMC code (0980926)
- `ULICA` - Street name (e.g., "Nowa", "Gołębicka")
- `ULIC` - ULIC code (e.g., 14330, 05762)
- `NUMERPORZADKOWY` - Building number (e.g., 11, 26, 5)
- `SZEROKOSC_GEOGRAFICZNA` - Latitude (e.g., 50.69216)
- `DLUGOSC_GEOGRAFICZNA` - Longitude (e.g., 21.74924)

**Example Row:**
```
świętokrzyskie,powiat sandomierski,Sandomierz,2609011,Sandomierz,0980926,Nowa,14330,11,50.69216,21.74924
```

---

## Implementation Recommendations

### Phase 1: Filter CSV File
- Create `scripts/filter-pitmap-sandomierz.js`
- Use readline streaming
- Filter to Sandomierz rows only
- Save to `data/pitmap-sandomierz.csv`
- Log: original size, filtered size, row count

### Phase 2: Create Matching Script
- Create `scripts/update-customers-gps-sandomierz.js`
- Load filtered CSV into memory (small enough: ~3.8k rows)
- Fetch customers from API (filter: city="Sandomierz")
- Match using simple string comparison
- Update via API (PUT /api/customers/:id)
- Generate report (matched, updated, failed)

### Phase 3: Testing
- Test with sample customers
- Verify GPS coordinates
- Check coordinate bounds
- Validate updates

### Phase 4: Full Update
- Run script against all Sandomierz customers
- Monitor progress
- Generate final statistics

---

## Dependencies

**Required:**
- Node.js 20.x (already available)
- Strapi API running
- CSV file access

**Not Required:**
- Elasticsearch (skipped per user request)
- External CSV parsers (using built-in readline)
- Complex fuzzy matching libraries (simple string matching sufficient)

---

## File Locations

**Scripts:**
- `scripts/filter-pitmap-sandomierz.js` (to create)
- `scripts/update-customers-gps-sandomierz.js` (to create)

**Data:**
- Input: `/home/sarnask8/Dokumenty/świętokrzyskie.csv` (32MB, 323k lines)
- Output: `data/pitmap-sandomierz.csv` (filtered, ~400KB, ~3.8k lines)

**Documentation:**
- This file: `PITMAP_SNMS_INTEGRATION_RESEARCH.md`
- Plan: `.cursor/plans/pitmap_sandomierz_gps_update_e6bbb67c.plan.md`

---

## Success Criteria

- ✅ Filtered CSV contains only Sandomierz data
- ✅ Matching script successfully matches customer addresses
- ✅ Customer GPS coordinates updated correctly
- ✅ No Elasticsearch dependency
- ✅ Simple, maintainable solution
- ✅ Follows SNMS environment patterns
- ✅ Uses existing API update patterns
- ✅ Memory-efficient processing







