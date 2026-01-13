# Update Customers with Default City/Powiat Values

## Default Values
- **City**: `Sandomierz`
- **Powiat**: `Sandomierski` (via location_district relation)

## Script Created

Created script: `scripts/update-customers-default-city-complete.js`

This script:
1. Finds the location_district record for "Sandomierski"
2. Updates ALL customers with:
   - `city = "Sandomierz"`
   - `location_district = <Sandomierski district ID>` (if found)

## Usage

### On VM (Production)

```bash
ssh sarnask8@10.0.222.219
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
node scripts/update-customers-default-city-complete.js
```

### Locally (Development)

```bash
cd strapi-crm-cp
node scripts/update-customers-default-city-complete.js
```

## What the Script Does

1. ✅ Connects to Strapi database
2. ✅ Searches for location_district "Sandomierski"
3. ✅ Gets all customers (up to 10,000)
4. ✅ Updates each customer:
   - Sets `city = "Sandomierz"`
   - Sets `location_district` relation if district found
5. ✅ Reports progress every 100 updates
6. ✅ Shows summary: updated count, skipped count

## Frontend Form Defaults

To set default values in customer forms, update the form components:

### Files to Update:
- `snms-frontend/src/components/forms/CustomerForm.tsx`
- Any other customer form components

### Default Values to Set:
```typescript
const [formData, setFormData] = useState({
  // ... other fields
  city: 'Sandomierz',
  // location_district: <Sandomierski ID> (if using relation)
});
```

## Notes

- The script updates ALL customers, not just empty ones
- If location_district "Sandomierski" is not found, only city will be updated
- The script processes up to 10,000 customers (adjust limit if needed)
- Progress is shown every 100 updates

## Status

- ✅ Script created: `scripts/update-customers-default-city-complete.js`
- ✅ Script deployed to VM
- ⏳ Script ready to run on VM
- ⏳ Frontend form defaults - needs update








