# Elasticsearch & Address GPS Integration

**Date:** 2026-01-04  
**Requirement:** Install Elasticsearch plugin + Match 40MB+ address file with GPS to customers

## ✅ Current Status

- ✅ Customer schema has `lat` and `lon` fields (decimal)
- ✅ Address fields: `address`, `city`, `postalCode`, `building`, `apartment`
- ⏳ Need: Elasticsearch plugin installation
- ⏳ Need: Address file processing script

## 📦 Elasticsearch Plugin

### Plugin: @geeky-biz-strapi-plugin-elasticsearch

**Installation:**
```bash
npm install @geeky-biz-strapi-plugin-elasticsearch
```

**Features:**
- Sync Strapi content with Elasticsearch
- Advanced search capabilities
- Scalable search operations
- GPS-based search support

### Configuration

Add to `config/plugins.ts`:
```typescript
'@geeky-biz-strapi-plugin-elasticsearch': {
  enabled: true,
  config: {
    node: env('ELASTICSEARCH_NODE', 'http://localhost:9200'),
    indexPrefix: 'strapi-',
    // Configure content types to index
    contentTypes: ['api::customer.customer'],
  },
},
```

---

## 📄 Address File Processing

### Requirements

1. **File Location:** (To be provided)
2. **File Size:** 40MB+
3. **File Format:** (CSV/JSON/Excel - to be determined)
4. **Fields:** Address + GPS coordinates (lat/lon)

### Processing Script Structure

```javascript
// scripts/match-addresses-gps.js

async function matchAddressesWithGPS() {
  // 1. Load address file (streaming for large files)
  // 2. Parse addresses and GPS coordinates
  // 3. Get all customers from Strapi
  // 4. Match addresses (exact/fuzzy/GPS-based)
  // 5. Update customer records with lat/lon
  // 6. Generate matching report
}
```

### Matching Strategy

1. **Exact Match:** Full address string
2. **Component Match:** Street + City + Postal Code
3. **Fuzzy Match:** Levenshtein distance for variations
4. **GPS Match:** Find closest coordinates (if needed)

---

## 🚀 Implementation Plan

### Phase 1: Elasticsearch Plugin
- [ ] Install plugin
- [ ] Configure connection
- [ ] Test installation

### Phase 2: Address File Processing
- [ ] Locate address file
- [ ] Analyze file structure
- [ ] Create processing script
- [ ] Implement matching logic

### Phase 3: Integration
- [ ] Match addresses to customers
- [ ] Update customer records (lat/lon)
- [ ] Verify data accuracy
- [ ] Generate report

---

**Status:** Ready for Implementation  
**Priority:** High








