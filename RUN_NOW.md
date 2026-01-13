# 🚀 Execute PITMAP Scripts NOW

## Quick Execution Commands

### Step 1: Copy Scripts to VM

From your local machine (in `copilotpy/strapi-crm-cp` directory):

```bash
# Option 1: Using SCP with password
scp scripts/filter-pitmap-sandomierz.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
scp scripts/update-customers-gps-sandomierz.js sarnask8@10.0.222.219:~/strapi-crm/scripts/

# Option 2: If you have SSH keys set up
scp scripts/*pitmap*.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
```

### Step 2: SSH to VM and Execute

```bash
# Connect to VM
ssh sarnask8@10.0.222.219
# Password: 1234qwer

# Once connected, run filter script:
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv

# Verify filtered file:
wc -l data/pitmap-sandomierz.csv
head -3 data/pitmap-sandomierz.csv

# Check Strapi is running:
curl http://localhost:1337/_health

# Run update script:
node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv

# Check debug logs:
cat .cursor/debug.log | jq '.' | head -50
```

### Step 3: One-Line Execution (from local machine)

If you have SSH keys configured:

```bash
# Filter
ssh sarnask8@10.0.222.219 "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/filter-pitmap-sandomierz.js /home/sarnask8/Dokumenty/świętokrzyskie.csv data/pitmap-sandomierz.csv"

# Update (after Strapi is confirmed running)
ssh sarnask8@10.0.222.219 "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/update-customers-gps-sandomierz.js data/pitmap-sandomierz.csv"
```

---

## What Will Happen

### Filter Script:
- ✅ Reads 32MB CSV file (323k lines)
- ✅ Filters to Sandomierz rows only
- ✅ Creates `data/pitmap-sandomierz.csv` (~400KB, ~3.8k lines)
- ✅ Shows statistics and progress

### Update Script:
- ✅ Loads filtered CSV addresses
- ✅ Fetches customers from Strapi API
- ✅ Matches addresses (street + building number)
- ✅ Updates GPS coordinates (lat/lon)
- ✅ Shows progress and statistics
- ✅ Logs all operations to `.cursor/debug.log`

---

## Expected Output

### Filter Script:
```
📂 Filtering PITMAP CSV file for Sandomierz...
Input:  /home/sarnask8/Dokumenty/świętokrzyskie.csv
Output: data/pitmap-sandomierz.csv

📊 Input file size: 32.45 MB
🔄 Processing CSV file...
   Processed 323456 lines, found 3842 Sandomierz rows...

✅ Filtering complete!
📊 Statistics:
   Total lines processed: 323,457
   Sandomierz rows: 3,842
   Output file size: 412.56 KB (0.40 MB)
```

### Update Script:
```
🔄 Starting GPS coordinate update for Sandomierz customers...
API URL: http://localhost:1337/api
CSV File: data/pitmap-sandomierz.csv

📂 Loading PITMAP address file...
✅ Loaded 3842 addresses with GPS coordinates

📊 Fetching customers from Sandomierz...
   Fetched page 1: 100 customers (total: 100)
✅ Total customers in Sandomierz: 100

🔄 Matching addresses and updating GPS coordinates...
   Processed: 100/100 | Matched: 45 | Updated: 45

✅ Update complete!
📊 Statistics:
   Addresses loaded: 3842
   Customers processed: 100
   Matched: 45
   Updated: 45
   Failed: 0
```

---

## Troubleshooting

### If scripts are not found on VM:
```bash
# Check scripts directory
ls -la ~/strapi-crm/scripts/*pitmap*

# If missing, copy them (from local machine):
scp scripts/*pitmap*.js sarnask8@10.0.222.219:~/strapi-crm/scripts/
```

### If Strapi is not running:
```bash
# Start Strapi
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20
npm run develop &

# Or check if already running:
ps aux | grep strapi
```

### If debug logs are empty:
- Check if `.cursor/` directory exists: `mkdir -p .cursor`
- Verify script has write permissions
- Check network connectivity to debug endpoint (logs fail silently if endpoint unavailable)

---

**Ready to execute!** Run the commands above to start. 🚀







