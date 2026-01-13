# PITMAP GPS Update - Debug Instrumentation Complete ✅

**Date:** 2026-01-04  
**Status:** 🔍 **Ready for Testing**  

---

## Summary

Both scripts have been fully instrumented with comprehensive debug logging covering all 7 hypotheses:

- ✅ **Hypothesis A**: CSV parsing failures
- ✅ **Hypothesis B**: HTTP API connection issues  
- ✅ **Hypothesis C**: Address matching logic failures
- ✅ **Hypothesis D**: GPS coordinate extraction failures
- ✅ **Hypothesis E**: API update failures
- ✅ **Hypothesis F**: Customer data structure mismatches
- ✅ **Hypothesis G**: Performance/timeout issues

---

## Instrumented Scripts

### 1. `scripts/filter-pitmap-sandomierz.js`
- Logs CSV file opening and header parsing
- Logs every CSV row processing (first 5 rows, then every 5000th)
- Logs row object creation and filtering decisions
- Logs matched rows (first 5 matches)

### 2. `scripts/update-customers-gps-sandomierz.js`
- Logs API URL construction and requests
- Logs HTTP response status codes and errors
- Logs customer data structure checks
- Logs address normalization and matching attempts
- Logs GPS coordinate extraction and validation
- Logs customer update requests and responses
- Logs processing progress and timing

---

## Debug Log Location

**Log File:** `.cursor/debug.log` (NDJSON format)  
**Log Endpoint:** `http://127.0.0.1:7242/ingest/feb1a53f-b42d-4707-9d73-6a166e2d5e02`

---

## Quick Test Instructions

### Step 1: Test Filter Script

```bash
# On VM
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

# Run filter script
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
```

**Check Results:**
- Filtered file created: `data/pitmap-sandomierz.csv`
- Script completes without errors
- Check debug logs for CSV parsing issues

### Step 2: Test Update Script

```bash
# Ensure Strapi is running
ssh strapi-vm "curl -s http://localhost:1337/_health"

# Run update script
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv
```

**Check Results:**
- Script connects to API successfully
- Customers fetched correctly
- Address matching attempts logged
- GPS coordinates extracted
- Updates succeed

---

## Log Analysis Commands

### View All Logs
```bash
cat .cursor/debug.log | jq '.'
```

### Count Logs by Hypothesis
```bash
cat .cursor/debug.log | jq -r '.hypothesisId' | sort | uniq -c
```

### Check Address Matching (Hypothesis C)
```bash
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="C") | "\(.location): \(.message) - \(.data)"'
```

### Check API Errors (Hypothesis B, E)
```bash
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="B" or .hypothesisId=="E") | "\(.message): \(.data)"'
```

### Check CSV Parsing (Hypothesis A)
```bash
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="A") | "\(.location): \(.message)"'
```

### Check GPS Extraction (Hypothesis D)
```bash
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="D") | "\(.message): \(.data)"'
```

---

## Expected Behavior

### Filter Script
- ✅ Processes CSV file line by line
- ✅ Parses header correctly
- ✅ Filters rows matching Sandomierz criteria
- ✅ Creates filtered output file
- ✅ Logs progress every 10,000 lines

### Update Script  
- ✅ Loads filtered CSV successfully
- ✅ Connects to Strapi API
- ✅ Fetches customers in pages
- ✅ Matches addresses using normalized strings
- ✅ Extracts GPS coordinates
- ✅ Updates customer records
- ✅ Handles errors gracefully

---

## Troubleshooting

### If logs are empty:
- Check if debug log endpoint is accessible
- Verify Node.js version (should be 20+)
- Check script execution for errors

### If API connection fails:
- Verify Strapi is running: `curl http://localhost:1337/_health`
- Check API URL in logs
- Verify JWT token if authentication required

### If matching fails:
- Check address normalization in logs
- Compare customer addresses vs PITMAP addresses
- Verify street name and building number extraction

---

## Next Steps

1. ✅ **Instrumentation Complete** - Scripts ready for testing
2. ⏳ **Run Filter Script** - Test CSV filtering
3. ⏳ **Run Update Script** - Test GPS updates
4. ⏳ **Analyze Logs** - Review debug output
5. ⏳ **Fix Issues** - Address any problems found
6. ⏳ **Verify Fixes** - Run again and confirm

---

## Collaboration Document

For detailed debugging hypotheses and analysis approach, see:
**`PITMAP_DEBUG_COLLABORATION.md`**

---

**Status:** Ready to test on VM 🚀







