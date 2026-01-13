# Elasticsearch Integration Research & Collaboration

**Date:** 2026-01-04  
**Goal:** Research and implement Elasticsearch for 40MB+ address file with GPS coordinates  
**Strapi Version:** 5.33.0

---

## 🔍 Research Summary

### Current Situation

1. **Customer Schema:** ✅ Has `lat` and `lon` fields (decimal type)
2. **Address File:** ⏳ 40MB+ CSV file with GPS coordinates (PITMAP source)
3. **File Location:** `/home/sarnask8/Dokumenty/świętokrzyskie.csv` (currently empty)
4. **Use Case:** Match PITMAP addresses with customer records and update GPS coordinates

### Why Elasticsearch?

- **Large Dataset:** 40MB+ address file requires efficient search
- **GPS-based Queries:** Need geolocation search capabilities
- **Performance:** Strapi's default search may be slow for large datasets
- **Scalability:** Address data will grow over time

---

## 📦 Elasticsearch Plugin Options for Strapi 5

### Option 1: @geeky-biz/strapi-plugin-elasticsearch ✅ VERIFIED

**Status:** ✅ **Verified and Compatible**  
**Package:** `@geeky-biz/strapi-plugin-elasticsearch`  
**Version:** 0.0.13 (latest, updated a month ago)  
**npm:** https://www.npmjs.com/package/@geeky-biz/strapi-plugin-elasticsearch  
**GitHub:** https://github.com/geeky-biz/strapi-plugin-elasticsearch

**Features:**
- ✅ Sync Strapi content with Elasticsearch
- ✅ Advanced search capabilities via `/api/elasticsearch/search`
- ✅ Automatic indexing with cron scheduling
- ✅ Admin UI integration (Configure Collections view)
- ✅ Data transformers support
- ✅ Configurable collections and attributes
- ✅ Export/Import indexing configuration
- ✅ Extensible search API

**Strapi Compatibility:** ✅ **Strapi v5** (latest version works for v5, v4 requires 0.0.8)  
**Elasticsearch Compatibility:** Elasticsearch v8 (may work with v7/v9)

**Installation:**
```bash
npm install @geeky-biz/strapi-plugin-elasticsearch
```

**Configuration:**
```typescript
// config/plugins.ts
const path = require('path');

export default ({ env }) => ({
  // ... other plugins
  'elasticsearch': {
    enabled: true,
    config: {
      indexingCronSchedule: env('ELASTIC_CRON_SCHEDULE', '00 23 * * *'), // Daily at 11 PM
      searchConnector: {
        host: env('ELASTIC_HOST', 'http://localhost:9200'),
        username: env('ELASTIC_USERNAME', ''),
        password: env('ELASTIC_PASSWORD', ''),
        certificate: env('ELASTIC_CERT_PATH') 
          ? path.join(__dirname, env('ELASTIC_CERT_PATH')) 
          : undefined,
      },
      indexAliasName: env('ELASTIC_ALIAS_NAME', 'strapi-crm'),
      allowIndexingMetadataFields: false, // Set to true to index createdAt, updatedAt, etc.
    },
  },
});
```

**Verification Status:**
- ✅ npm package exists and is active
- ✅ Strapi 5.x compatible (explicitly supports v5)
- ✅ GitHub repository available
- ✅ Recent updates (version 0.0.13 released a month ago)
- ✅ MIT license
- ✅ Documentation available on npm

### Option 2: Custom Elasticsearch Integration

**Approach:** Direct integration using `@elastic/elasticsearch` package

**Pros:**
- Full control over indexing
- No plugin dependency
- Custom query logic
- Strapi 5.x compatible

**Cons:**
- More development work
- Need to implement sync logic manually

**Installation:**
```bash
npm install @elastic/elasticsearch
```

**Implementation:**
- Create custom service for Elasticsearch operations
- Implement lifecycle hooks to sync data
- Custom search endpoints

### Option 3: Alternative Solutions

#### A. Strapi Built-in Search (if dataset is manageable)
- Use Strapi's default query system
- Filter by address fields
- May be sufficient if dataset < 100K records

#### B. PostgreSQL Full-Text Search (if using PostgreSQL)
- Use PostgreSQL's native search
- PostGIS for geolocation queries
- Better than SQLite for large datasets

#### C. Redis Search Module
- Fast in-memory search
- Good for frequently accessed data
- Limited geolocation features

---

## 🎯 Recommended Approach

### Phase 1: Verify Requirements

1. **Check Address File:**
   - Verify file size and structure
   - Analyze CSV format
   - Count records

2. **Estimate Dataset Size:**
   - Current customer count
   - Expected address records
   - Performance requirements

### Phase 2: Choose Solution

**Decision Matrix:**

| Solution | Setup Complexity | Performance | GPS Support | Strapi 5 Compatible |
|----------|-----------------|-------------|-------------|---------------------|
| Elasticsearch Plugin | Medium | ⭐⭐⭐⭐⭐ | ✅ Excellent | ⚠️ Needs verification |
| Custom Elasticsearch | High | ⭐⭐⭐⭐⭐ | ✅ Excellent | ✅ Yes |
| Strapi Built-in | Low | ⭐⭐⭐ | ❌ Limited | ✅ Yes |
| PostgreSQL + PostGIS | Medium | ⭐⭐⭐⭐ | ✅ Good | ✅ Yes |

### Phase 3: Implementation

**If using Elasticsearch Plugin:**
1. Install Elasticsearch server
2. Install plugin package
3. Configure plugin
4. Test sync functionality
5. Implement address matching script

**If using Custom Integration:**
1. Install `@elastic/elasticsearch`
2. Create Elasticsearch service
3. Implement data sync hooks
4. Create search endpoints
5. Implement address matching script

---

## 🚀 Next Steps

### Immediate Actions

1. **Verify Elasticsearch Plugin:**
   - Check npm registry for `@geeky-biz-strapi-plugin-elasticsearch`
   - Review GitHub repository (if exists)
   - Check Strapi 5.x compatibility

2. **Analyze Address File:**
   - Access PITMAP admin panel
   - Export address data with GPS
   - Analyze file structure
   - Count records

3. **Test Current Performance:**
   - Query customer records with filters
   - Measure response times
   - Determine if Elasticsearch is actually needed

### Implementation Plan

1. **Week 1: Research & Setup**
   - Verify plugin compatibility
   - Set up Elasticsearch server (if needed)
   - Install and configure plugin/custom solution

2. **Week 2: Address Processing**
   - Export PITMAP address data
   - Create address matching script
   - Implement GPS coordinate update logic

3. **Week 3: Testing & Optimization**
   - Test address matching accuracy
   - Optimize search queries
   - Performance testing

---

## 📝 Notes

- **Current Database:** SQLite (better-sqlite3)
- **Address File Source:** UKE PITMAP (https://pitmap.uke.gov.pl/admin/#/)
- **Customer Schema:** Has `lat`, `lon`, `address`, `city`, `postalCode`, `building`, `apartment` fields
- **TERYT Integration:** Already implemented (TERC, SIMC, ULIC dictionaries)

---

## 🔗 Resources

- [Elasticsearch Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)
- [Strapi Plugin Development](https://docs.strapi.io/dev-docs/plugins)
- [UKE PITMAP System](https://pitmap.uke.gov.pl/admin/#/)
- [Geolocation Search in Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current/geo-queries.html)

---

**Status:** Research Phase  
**Next Action:** Verify plugin availability and compatibility

