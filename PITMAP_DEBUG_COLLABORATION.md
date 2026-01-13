# PITMAP GPS Update - Debug Collaboration Document

**Date:** 2026-01-04  
**Status:** 🔍 **Debug Mode Active**  
**Scripts:** `filter-pitmap-sandomierz.js`, `update-customers-gps-sandomierz.js`

---

## Overview

This document tracks debugging hypotheses and instrumentation for the PITMAP GPS update scripts. All scripts are instrumented with comprehensive logging to identify issues during runtime.

---

## Debug Hypotheses

### Hypothesis A: CSV Parsing Failures
**Problem:** CSV file may contain malformed lines, encoding issues, or inconsistent delimiters causing parsing failures.

**Evidence to Collect:**
- Line numbers where parsing fails
- Character encoding issues
- Missing or unexpected header fields
- Malformed CSV rows

**Instrumentation:**
- Log every CSV line read with line number
- Log header field extraction
- Log parsing errors with full line content
- Validate CSV structure before processing

---

### Hypothesis B: HTTP API Connection Issues
**Problem:** API requests fail due to connection refused, timeouts, or incorrect URL formatting.

**Evidence to Collect:**
- API URL construction (hostname, port, path)
- Connection error codes and messages
- Request timing and response codes
- HTTP status codes and error responses

**Instrumentation:**
- Log full API URL for each request
- Log request method and endpoint
- Log HTTP status codes and response bodies
- Log connection errors with details

---

### Hypothesis C: Address Matching Logic Failures
**Problem:** Normalization or matching logic fails to match addresses correctly, causing no matches even when addresses should match.

**Evidence to Collect:**
- Customer address field values (raw and normalized)
- PITMAP address field values (raw and normalized)
- Street name extraction results
- Building number extraction results
- Matching comparison results

**Instrumentation:**
- Log raw customer addresses before normalization
- Log normalized customer addresses
- Log raw PITMAP addresses before normalization
- Log normalized PITMAP addresses
- Log extracted street names and building numbers
- Log matching comparison results (streetMatch, buildingMatch)
- Log all failed matches with both values

---

### Hypothesis D: GPS Coordinate Extraction Failures
**Problem:** GPS coordinates fail to extract or validate, causing valid matches to be skipped.

**Evidence to Collect:**
- Raw GPS field values from PITMAP data
- Parsed lat/lon values
- GPS validation results (bounds checking)
- Coordinate format issues

**Instrumentation:**
- Log raw GPS field values from CSV
- Log parsed lat/lon values
- Log GPS validation results
- Log coordinate format errors

---

### Hypothesis E: API Update Failures
**Problem:** Customer updates fail due to validation errors, permission issues, or data format problems.

**Evidence to Collect:**
- Update payload structure
- API error responses (status codes, error messages)
- Customer ID values
- Update request/response data

**Instrumentation:**
- Log update payload before sending
- Log API response status codes
- Log API error messages
- Log customer IDs being updated
- Log successful vs failed updates

---

### Hypothesis F: Customer Data Structure Mismatches
**Problem:** Customer data from API doesn't match expected schema (field names, types, null values).

**Evidence to Collect:**
- Customer object structure
- Field names and types
- Null/undefined field values
- Unexpected data formats

**Instrumentation:**
- Log sample customer objects from API
- Log field access results (address, city, building)
- Log null/undefined checks
- Log data type issues

---

### Hypothesis G: Performance/Timeout Issues
**Problem:** Script runs too slowly or times out when processing large datasets.

**Evidence to Collect:**
- Processing times per customer
- Total execution time
- Memory usage
- Rate limiting from API

**Instrumentation:**
- Log start/end timestamps
- Log processing time per customer batch
- Log API request timing
- Monitor memory usage

---

## Instrumentation Strategy

### Debug Log Format

All logs use NDJSON format written to: `.cursor/debug.log`

Each log entry includes:
- `sessionId`: Current debugging session identifier
- `runId`: Current script execution run identifier
- `hypothesisId`: Which hypothesis this log supports (A-G)
- `location`: File and line number (file.js:line)
- `message`: Human-readable description
- `data`: Object with relevant debugging data
- `timestamp`: Unix timestamp in milliseconds

### Log Locations

**Filter Script (`filter-pitmap-sandomierz.js`):**
- CSV file opening
- Header parsing
- Each CSV row processing
- Row filtering decisions
- Output file writing
- Error handling

**Update Script (`update-customers-gps-sandomierz.js`):**
- API URL construction
- Customer fetching (pagination)
- CSV loading
- Address normalization
- Matching logic (before/after)
- GPS extraction
- API update requests (request/response)
- Error handling

---

## Test Plan

### Step 1: Test CSV Filter Script
```bash
# Clear debug log
rm -f .cursor/debug.log

# Run filter script
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv

# Analyze logs
cat .cursor/debug.log | jq '.hypothesisId' | sort | uniq -c
```

**Expected Results:**
- Filter script completes without errors
- Filtered file created with Sandomierz data only
- Logs show CSV parsing success
- Logs show filtering decisions

### Step 2: Test GPS Update Script (Sample)
```bash
# Clear debug log
rm -f .cursor/debug.log

# Ensure Strapi is running
ssh strapi-vm "curl -s http://localhost:1337/_health"

# Run update script
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv

# Analyze logs
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="C") | "\(.location): \(.message) - \(.data)"' | head -20
```

**Expected Results:**
- Script connects to API successfully
- Customers fetched correctly
- Address matching attempts logged
- Successful matches identified
- GPS coordinates extracted correctly
- Updates succeed

---

## Analysis Commands

### Check All Hypotheses Coverage
```bash
cat .cursor/debug.log | jq -r '.hypothesisId' | sort | uniq -c
```

### Analyze Address Matching (Hypothesis C)
```bash
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="C") | "\(.location): \(.message)"' | head -50
```

### Analyze API Errors (Hypothesis B, E)
```bash
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="B" or .hypothesisId=="E") | "\(.message): \(.data)"'
```

### Check CSV Parsing (Hypothesis A)
```bash
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="A") | "\(.location): \(.message) - Line: \(.data.lineNumber // "N/A")"'
```

---

## Next Steps

1. ✅ **Instrument Scripts** - Add comprehensive debug logging
2. ⏳ **Run Filter Script** - Test CSV filtering with logs
3. ⏳ **Run Update Script** - Test GPS update with logs
4. ⏳ **Analyze Logs** - Evaluate each hypothesis
5. ⏳ **Fix Issues** - Address confirmed problems
6. ⏳ **Verify Fixes** - Run again and confirm resolution

---

## Collaboration Notes

- All scripts use HTTP-based logging to `http://127.0.0.1:7242/ingest/feb1a53f-b42d-4707-9d73-6a166e2d5e02`
- Logs are written to `.cursor/debug.log` in NDJSON format
- Each hypothesis has specific instrumentation points
- Debug logs remain active during fixes for verification
- Remove logs only after successful verification and user confirmation

---

**Status:** Ready for instrumentation and testing







