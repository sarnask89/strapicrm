# PITMAP Scripts - VM Execution Guide

**Date:** 2026-01-04  
**Status:** Ready to Execute

---

## Quick Execution Steps

### Step 1: Ensure Scripts are on VM

Copy scripts to VM (if not already there):

```bash
# From local machine
scp scripts/filter-pitmap-sandomierz.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
scp scripts/update-customers-gps-sandomierz.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
```

Or use the deployment script:
```bash
cd strapi-crm-cp
bash scripts/deploy-pitmap-scripts.sh
```

### Step 2: SSH to VM

```bash
ssh sarnask8@10.0.222.219
# Password: 1234qwer
```

### Step 3: Run Filter Script

```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

# Run filter script
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
```

**Expected Output:**
- Filtered file created: `data/pitmap-sandomierz.csv`
- Statistics showing filtered rows count
- File size reduction percentage

### Step 4: Verify Filtered File

```bash
# Check file exists and size
ls -lh data/pitmap-sandomierz.csv

# View first few rows
head -5 data/pitmap-sandomierz.csv

# Count lines
wc -l data/pitmap-sandomierz.csv
```

### Step 5: Ensure Strapi is Running

```bash
# Check Strapi health
curl -s http://localhost:1337/_health

# If not running, start it:
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run develop &
```

### Step 6: Run GPS Update Script

```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

# Run update script
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv
```

**Expected Output:**
- Addresses loaded from CSV
- Customers fetched from API
- Matching progress
- Update statistics

### Step 7: Check Debug Logs

Debug logs are written to `.cursor/debug.log` in NDJSON format.

**View logs:**
```bash
# View all logs
cat .cursor/debug.log | jq '.'

# Count by hypothesis
cat .cursor/debug.log | jq -r '.hypothesisId' | sort | uniq -c

# Check for errors
cat .cursor/debug.log | jq -r 'select(.hypothesisId=="B" or .hypothesisId=="E") | .message'
```

---

## One-Line Execution (Copy-Paste)

**Filter Script:**
```bash
cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv
```

**Update Script (after Strapi is running):**
```bash
cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv
```

---

## Troubleshooting

### Scripts Not Found
- Verify scripts are in `~/strapi-crm/scripts/`
- Check file permissions: `chmod +x scripts/*.js`

### Node.js Not Found
- Use: `source ~/.nvm/nvm.sh && nvm use 20`
- Verify: `node --version` should show v20.x.x

### Strapi Not Running
- Start Strapi: `cd ~/strapi-crm && npm run develop`
- Check port: `netstat -tlnp | grep 1337`

### API Connection Errors
- Verify Strapi is accessible: `curl http://localhost:1337/api/customers`
- Check API URL in script output
- Verify JWT token if authentication required

### No Matches Found
- Check debug logs for address matching details
- Verify customer addresses format
- Check PITMAP address format

---

## Success Indicators

✅ **Filter Script:**
- Filtered file created (`data/pitmap-sandomierz.csv`)
- File size ~400KB (reduced from 32MB)
- Row count ~3,800 (reduced from 323k)

✅ **Update Script:**
- Addresses loaded successfully
- Customers fetched from API
- Matches found and GPS coordinates updated
- Statistics show updated count > 0

---

**Next:** Analyze debug logs and verify results







