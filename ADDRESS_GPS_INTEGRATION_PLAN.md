# Address & GPS Coordinates Integration Plan

**Date:** 2026-01-04  
**Requirement:** Match large address file (40MB+) with GPS coordinates to customer addresses

## 📋 Requirements

1. **Elasticsearch Plugin** - For advanced search functionality
2. **Large Address File Processing** - 40MB+ file with addresses and GPS coordinates
3. **Address Matching** - Pair/match addresses with customer records

## 🎯 Objectives

- Install and configure Elasticsearch plugin for Strapi
- Process large address file with GPS coordinates
- Match addresses to customer records
- Store GPS coordinates in customer records (lat/lon fields)

---

## 1. Elasticsearch Plugin Installation

### Research & Installation

**Plugin Options:**
- `strapi-plugin-elasticsearch` (Community)
- `@strapi/plugin-elasticsearch` (Check if official)

**Steps:**
1. Research compatible plugin for Strapi 5.x
2. Install plugin
3. Configure Elasticsearch connection
4. Index customer data for search

### Configuration Needs
- Elasticsearch server URL
- Index name for customers
- Mapping for address fields

---

## 2. Address File Processing

### File Structure (Expected)
- **Format:** CSV/Excel/JSON
- **Size:** 40MB+
- **Fields:** Address, GPS coordinates (lat/lon), possibly street names, postal codes
- **Location:** To be determined

### Processing Approach

#### Option A: Direct Database Matching
1. Load address file into memory (or stream for large files)
2. For each customer:
   - Match address (fuzzy matching if needed)
   - Extract GPS coordinates
   - Update customer record with lat/lon

#### Option B: Elasticsearch Matching
1. Import address file to Elasticsearch
2. Use Elasticsearch to match customer addresses
3. Get GPS coordinates from matched records
4. Update customer records

#### Option C: TERYT Integration
- If addresses are Polish addresses, use TERYT data
- Match with existing TERYT location data
- Add GPS coordinates from address file

---

## 3. Address Matching Strategy

### Matching Methods

1. **Exact Match:**
   - Full address string match
   - Street + city + postal code

2. **Fuzzy Match:**
   - Levenshtein distance
   - Address normalization
   - Handle variations in format

3. **Component Match:**
   - Match by: street, city, postal code separately
   - Combine matches with scoring

4. **GPS-Based Match:**
   - If customer has approximate location
   - Find closest GPS coordinates
   - Match within radius

### Data Flow

```
Large Address File (40MB+)
    ↓
Parse & Load (streaming for large files)
    ↓
Index in Elasticsearch (optional)
    ↓
For each Customer:
    ↓
Match Address (exact/fuzzy/GPS)
    ↓
Extract GPS Coordinates
    ↓
Update Customer Record:
    - lat (latitude)
    - lon (longitude)
```

---

## 4. Customer Schema

### Current Fields (from schema.json)
- `address` (text) - Full address
- `city` (string) - City name
- `postalCode` (string) - Postal code
- `lat` (decimal) - Latitude ✅ EXISTS
- `lon` (decimal) - Longitude ✅ EXISTS
- `location_district` (relation) - TERYT district
- `location_city` (relation) - TERYT city

**Good News:** Customer schema already has `lat` and `lon` fields!

---

## 5. Implementation Steps

### Phase 1: Elasticsearch Setup
- [ ] Install Elasticsearch plugin
- [ ] Configure Elasticsearch connection
- [ ] Test plugin installation

### Phase 2: Address File Analysis
- [ ] Locate address file
- [ ] Analyze file structure
- [ ] Identify fields (address, lat, lon, etc.)
- [ ] Determine file format (CSV/JSON/Excel)

### Phase 3: Matching Script Development
- [ ] Create script to process address file
- [ ] Implement matching logic
- [ ] Handle large file (streaming/chunking)
- [ ] Test matching accuracy

### Phase 4: Integration
- [ ] Update customer records with GPS coordinates
- [ ] Verify data accuracy
- [ ] Handle unmatched addresses
- [ ] Generate matching report

---

## 6. Technical Considerations

### Large File Handling
- **Streaming:** Process file line-by-line (for CSV/JSON)
- **Chunking:** Process in batches
- **Memory:** Avoid loading entire file into memory
- **Progress:** Show progress for large files

### Performance
- **Batch Updates:** Update customers in batches
- **Indexing:** Use Elasticsearch for fast lookups
- **Caching:** Cache address data during processing

### Data Quality
- **Validation:** Validate GPS coordinates
- **Normalization:** Normalize address formats
- **Deduplication:** Handle duplicate addresses
- **Error Handling:** Log unmatched addresses

---

## 7. Script Structure (Draft)

```javascript
// scripts/match-addresses-gps.js

async function matchAddressesWithGPS() {
  // 1. Load address file (streaming)
  // 2. Parse addresses and GPS coordinates
  // 3. Get all customers
  // 4. For each customer:
  //    - Match address
  //    - Get GPS coordinates
  //    - Update customer record
  // 5. Generate report
}
```

---

## 8. Next Steps

1. **Locate Address File**
   - Where is the 40MB+ address file?
   - What format is it?
   - What fields does it contain?

2. **Install Elasticsearch Plugin**
   - Research compatible plugin
   - Install and configure
   - Test functionality

3. **Develop Matching Script**
   - Based on file format
   - Implement matching logic
   - Handle large file efficiently

---

## 📝 Questions to Answer

1. Where is the address file located?
2. What format is the file? (CSV, JSON, Excel, etc.)
3. What fields are in the file? (address, lat, lon, street, city, etc.)
4. How should addresses be matched? (exact, fuzzy, GPS-based)
5. Should we use Elasticsearch for matching or direct database?
6. What's the priority? (Speed vs. Accuracy)

---

**Status:** Planning Phase - Awaiting Address File Details  
**Priority:** High - Elasticsearch plugin + Address matching needed








