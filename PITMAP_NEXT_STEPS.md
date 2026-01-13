# PITMAP GPS Update - Next Steps

**Status:** ✅ **Ready for Execution**  
**Date:** 2026-01-04

---

## Summary

✅ **Completed:**
- Filter script created and instrumented (`filter-pitmap-sandomierz.js`)
- Update script created and instrumented (`update-customers-gps-sandomierz.js`)
- Debug logging added (7 hypotheses covered)
- Collaboration document created
- Execution guide created

⏳ **Next:** Execute scripts on VM and analyze results

---

## Execution Instructions

### Option 1: Manual Execution (Recommended)

**1. Connect to VM:**
```bash
ssh sarnask8@10.0.222.219
# Password: 1234qwer
```

**2. Ensure scripts are deployed:**
```bash
cd ~/strapi-crm/scripts
ls -la filter-pitmap-sandomierz.js update-customers-gps-sandomierz.js
```

If scripts are missing, copy from local machine:
```bash
# From local terminal
scp strapi-crm-cp/scripts/filter-pitmap-sandomierz.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
scp strapi-crm-cp/scripts/update-customers-gps-sandomierz.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
```

**3. Run Filter Script:**
```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
```

**Expected:** Filtered file created with ~3,800 Sandomierz rows

**4. Verify Filtered File:**
```bash
wc -l data/pitmap-sandomierz.csv
head -3 data/pitmap-sandomierz.csv
```

**5. Check Strapi is Running:**
```bash
curl -s http://localhost:1337/_health
```

If not running:
```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run develop &
```

**6. Run GPS Update Script:**
```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv
```

**Expected:** Customers matched and GPS coordinates updated

**7. Analyze Debug Logs:**
```bash
# View logs
cat .cursor/debug.log | jq '.'

# Check for errors
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="B" or .hypothesisId=="E") | .message'

# Count by hypothesis
cat .cursor/debug.log | jq -r '.hypothesisId' | sort | uniq -c
```

---

### Option 2: One-Line Execution

**Filter:**
```bash
ssh sarnask8@10.0.222.219 "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv"
```

**Update:**
```bash
ssh sarnask8@10.0.222.219 "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv"
```

---

## What to Look For

### ✅ Success Indicators:
- Filter script: Creates `data/pitmap-sandomierz.csv` (~400KB)
- Update script: Shows "Updated: X customers" > 0
- No critical errors in console
- Debug logs show successful API calls and matches

### ⚠️ Issues to Watch:
- **CSV parsing errors** (Hypothesis A logs)
- **API connection failures** (Hypothesis B logs)
- **No matches found** (Hypothesis C logs - check address normalization)
- **GPS extraction failures** (Hypothesis D logs)
- **Update failures** (Hypothesis E logs)

---

## Debug Analysis

After running, analyze logs:

1. **Check Hypothesis Coverage:**
   ```bash
   cat .cursor/debug.log | jq -r '.hypothesisId' | sort | uniq -c
   ```
   Should see logs for A, B, C, D, E, F, G

2. **Check for Errors:**
   ```bash
   cat .cursor/debug.log | jq -r 'select(.message | contains("error") or contains("Error") or contains("failed")) | "\(.hypothesisId): \(.message)"'
   ```

3. **Review Address Matching:**
   ```bash
   cat .cursor/debug.log | jq -r 'select(.hypothesisId=="C") | "\(.message): \(.data | tostring)"'
   ```

4. **Check API Performance:**
   ```bash
   cat .cursor/debug.log | jq -r 'select(.hypothesisId=="G") | .data'
   ```

---

## Files Ready

- ✅ `scripts/filter-pitmap-sandomierz.js` - Filter CSV script (instrumented)
- ✅ `scripts/update-customers-gps-sandomierz.js` - GPS update script (instrumented)
- ✅ `PITMAP_DEBUG_COLLABORATION.md` - Debug hypotheses and strategy
- ✅ `PITMAP_DEBUG_READY.md` - Testing instructions
- ✅ `PITMAP_VM_EXECUTION.md` - VM execution guide
- ✅ `PITMAP_SANDOMIERZ_UPDATE.md` - Implementation documentation

---

**Ready to execute!** 🚀







