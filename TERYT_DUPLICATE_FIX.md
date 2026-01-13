# TERYT Duplicate Street Names Fix

## Problem
The TERYT import was creating duplicate street records for:
1. Same street name with different word order (e.g., "Ignacego Maciejowskiego" vs "Maciejowskiego Ignacego")
2. Streets with cities vs streets without cities (e.g., "Reformacka" in Sandomierz vs "Reformacka" with no city)

## Solution
Enhanced the `importUlic` function in `teryt-service.js` with:

### 1. Street Name Normalization
- Converts to lowercase
- Removes extra spaces
- Sorts words alphabetically
- This makes "Ignacego Maciejowskiego" and "Maciejowskiego Ignacego" identical

### 2. Duplicate Detection Logic
- **First pass**: Collects all records and identifies duplicates using normalized names
- **Preference rules**:
  - Records with cities are preferred over records without cities
  - If both have cities and same city → keep first
  - If both have cities but different cities → they're different streets (both kept)
  - If both without cities → keep first

### 3. Import Phase
- Checks for existing records by `identifier + city`
- Also checks for duplicates by normalized name + city
- Skips duplicates and logs statistics

## Changes Made

### Files Modified
- `strapi-crm-cp/src/plugins/teryt-import/server/services/teryt-service.js`
  - Added `normalizeStreetName()` method
  - Enhanced `importUlic()` with duplicate detection
  - Fixed `importSimc()` to use `identifier` instead of `ident`

### Schema Compatibility
- Uses `identifier` field for streets (matches schema)
- Uses `identifier` field for cities (matches schema)

## Usage

After this fix, when importing TERYT ULIC data:
1. Duplicates will be detected and skipped
2. Statistics will show: `imported`, `skipped`, `duplicates`
3. Only unique streets (by normalized name + city) will be imported

## Example

Before:
- "Ignacego Maciejowskiego" in Sandomierz → imported
- "Maciejowskiego Ignacego" (no city) → imported (duplicate!)

After:
- "Ignacego Maciejowskiego" in Sandomierz → imported
- "Maciejowskiego Ignacego" (no city) → skipped (duplicate detected)

## Testing

To test the fix:
1. Clear existing TERYT street data (if needed)
2. Re-import ULIC data
3. Check logs for duplicate detection statistics
4. Verify no duplicate street names exist in the database









