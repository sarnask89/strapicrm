# UKE PITMAP Integration Plan

**Date:** 2026-01-04  
**Source:** https://pitmap.uke.gov.pl/admin/#/  
**Purpose:** Integrate address data with GPS coordinates from UKE PITMAP system

## 📋 About UKE PITMAP

**UKE** = Urząd Komunikacji Elektronicznej (Polish Office of Electronic Communications)  
**PITMAP** = Polish Infrastructure Telecommunications Mapping system (part of PIT)

**URL:** https://pitmap.uke.gov.pl/admin/#/

### What is PITMAP?

PITMAP is UKE's system for mapping telecommunications infrastructure in Poland. It's part of the PIT (Punkt Informacyjny ds. Telekomunikacji) system. It contains:
- Address data with GPS coordinates (WGS-84)
- Telecommunications infrastructure locations
- Network node locations
- Service area mappings
- Geocoding functionality (geokodowanie)

### Key Features from UKE Documentation

According to UKE documentation:
- **Geokodowanie**: PIT system offers geocoding functionality
- Generates GPS coordinates (WGS-84) based on TERC, SIMC, ULIC identifiers
- Automatic location mapping based on address identifiers
- Uses Polish address dictionaries (TERC, SIMC, ULIC, PRG)

## 🎯 Integration Goals

1. **Extract Address Data** - Get address data with GPS coordinates from PITMAP
2. **Match with Customers** - Match PITMAP addresses with customer records
3. **Update GPS Coordinates** - Store lat/lon in customer records
4. **Elasticsearch Integration** - Index data for advanced search

## 📊 Data Structure (Expected)

PITMAP likely contains:
- **Address fields:** Full address, street, city, postal code
- **GPS coordinates:** Latitude, Longitude
- **Infrastructure data:** Network nodes, service areas
- **Location identifiers:** Possibly TERYT codes

## 🔧 Integration Approaches

### Option 1: PIT API Integration (Preferred if Available)
- **Status:** PIT API exists (OpenAPI Specification)
- **Authentication:** Centralny System Uwierzytelniania UKE (Profil Zaufany)
- **Documentation:** Available for registered entities
- **Reference:** UKE_INTEGRACJA_DOKUMENTACJA.md (lines 129-131)
- Fetch address data with GPS coordinates via API
- Process data in batches

### Option 2: Data Export from PITMAP
- Export data from PITMAP admin panel (https://pitmap.uke.gov.pl/admin/#/)
- **File Size:** 40MB+ (as mentioned)
- **Format:** Likely CSV/JSON/Excel
- Process exported file
- Match with customer records

### Option 3: Geocoding via TERYT/SIMC/ULIC
- Use existing TERYT import plugin
- Leverage PIT geocoding: GPS coordinates generated from TERC/SIMC/ULIC
- Match customers using TERYT identifiers
- Generate GPS coordinates using PIT geocoding logic

### Option 4: Combined Approach
- Use TERYT data (already in system) for address matching
- Get GPS coordinates from PITMAP export file
- Combine both data sources for accurate matching

## 📝 Implementation Steps

### Phase 1: Data Access
- [ ] Access PITMAP admin panel (https://pitmap.uke.gov.pl/admin/#/)
- [ ] Research PIT API documentation (if available)
- [ ] Determine authentication method (Profil Zaufany/eID)
- [ ] Export or access address data with GPS coordinates
- [ ] Identify data format and structure (40MB+ file)

### Phase 2: Data Processing
- [ ] Extract address data with GPS coordinates from PITMAP
- [ ] Parse file (CSV/JSON/Excel - 40MB+)
- [ ] Normalize address formats
- [ ] Handle large datasets (streaming/chunking)
- [ ] Store in temporary storage (DB/file)
- [ ] Leverage existing TERYT data for matching

### Phase 3: Address Matching
- [ ] Get all customer records from Strapi
- [ ] Match addresses using multiple strategies:
  - **Exact match:** Full address string
  - **TERYT match:** Use TERC/SIMC/ULIC codes (if available)
  - **Component match:** Street + City + Postal Code
  - **Fuzzy match:** Levenshtein distance for variations
- [ ] Update customer records with GPS coordinates (lat/lon fields)
- [ ] Generate matching report

### Phase 4: Elasticsearch Integration
- [ ] Install Elasticsearch plugin (`@geeky-biz-strapi-plugin-elasticsearch`)
- [ ] Configure Elasticsearch connection
- [ ] Index customer data with GPS coordinates
- [ ] Enable GPS-based geolocation search
- [ ] Configure geolocation queries for address matching

## 🔍 Research Needed

1. **PITMAP Data Access**
   - ✅ **URL:** https://pitmap.uke.gov.pl/admin/#/
   - Login and explore export options
   - Check for API access (PIT API exists but may need registration)
   - Authentication: Profil Zaufany (eID) required

2. **Data Export Options**
   - Export functionality in admin panel
   - Export format (CSV/JSON/Excel)
   - File size: 40MB+ (confirmed)
   - Fields included: Address + GPS coordinates

3. **Data Structure** (To be determined)
   - Address fields format
   - GPS coordinate format (WGS-84 expected)
   - TERYT code compatibility (TERC/SIMC/ULIC)
   - Additional fields available

4. **PIT API Access** (Optional)
   - Documentation: Available for registered entities
   - OpenAPI Specification
   - Reference: UKE_INTEGRACJA_DOKUMENTACJA.md

## 🚀 Next Steps

1. **Access PITMAP System** ⏳
   - Login to https://pitmap.uke.gov.pl/admin/#/
   - Use Profil Zaufany (eID) for authentication
   - Explore available data export options
   - Export address data with GPS coordinates (40MB+ file)
   - Document data structure and format

2. **Analyze Exported Data**
   - Identify file format (CSV/JSON/Excel)
   - Map fields (address, lat, lon, TERC, SIMC, ULIC, etc.)
   - Understand data structure

3. **Create Integration Script**
   - Process large file (40MB+) efficiently (streaming)
   - Match addresses with customer records
   - Use existing TERYT data for better matching
   - Update customer lat/lon fields
   - Generate matching report

4. **Install Elasticsearch Plugin** ⚠️ **REQUIRED**
   - Install: `npm install @geeky-biz-strapi-plugin-elasticsearch`
   - Configure for GPS-based search
   - Index customer data with coordinates

## 📚 Resources

- **PITMAP URL:** https://pitmap.uke.gov.pl/admin/#/
- **PIT Main Site:** https://pit.uke.gov.pl/
- **UKE Official Site:** https://www.uke.gov.pl/
- **UKE Integration Docs:** `UKE_INTEGRACJA_DOKUMENTACJA.md` (in project)
- **TERYT Plugin:** Already integrated (`src/plugins/teryt-import`)
- **PIT Geocoding Info:** UKE_INTEGRACJA_DOKUMENTACJA.md (lines 276-279)
  - GPS coordinates generated from TERC, SIMC, ULIC identifiers
  - WGS-84 coordinate system
  - Automatic location mapping

## ✅ System Advantages

Your system already has:
- ✅ **TERYT Import Plugin** - Polish address dictionaries (TERC, SIMC, ULIC)
- ✅ **Customer Schema** - Has `lat` and `lon` fields (decimal type)
- ✅ **UKE Integration Knowledge** - Documentation exists in project
- ✅ **Address Fields** - `address`, `city`, `postalCode`, `building`, `apartment`

This makes integration easier - we can use TERYT codes for better matching!

## ⚠️ Important Notes

- **Authentication:** PITMAP likely requires authentication
- **Data Privacy:** Ensure compliance with data protection regulations
- **Large Dataset:** 40MB+ file requires efficient processing
- **Updates:** Consider update frequency (one-time or periodic sync)

---

**Status:** Research Phase  
**Priority:** High - Needed for address matching with GPS coordinates

