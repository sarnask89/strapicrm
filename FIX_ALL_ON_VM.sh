#!/bin/bash

# Comprehensive Fix Script for Strapi on VM
# This script will import content types and verify all files

set -e

VM_PATH="$HOME/strapi-crm"
EXPORT_DIR="$VM_PATH/strapi-export"
BASE_URL="http://localhost:1337"

echo "=========================================="
echo "Strapi VM Fix Script"
echo "=========================================="
echo ""

# Step 1: Check if Strapi is running
echo "Step 1: Checking Strapi status..."
if ps aux | grep -E '[s]trapi|node.*develop' > /dev/null 2>&1; then
    echo "  [INFO] Strapi is running"
    echo "  [WARN] Strapi should be stopped for import"
    echo "  [ACTION] Please stop Strapi (Ctrl+C in the terminal running it)"
    echo "  Waiting 5 seconds for you to stop Strapi..."
    sleep 5
    if ps aux | grep -E '[s]trapi|node.*develop' > /dev/null 2>&1; then
        echo "  [ERROR] Strapi is still running. Please stop it and run this script again."
        exit 1
    fi
else
    echo "  [OK] Strapi is not running (good for import)"
fi
echo ""

# Step 2: Verify export folder exists
echo "Step 2: Verifying export folder..."
if [ ! -d "$EXPORT_DIR" ]; then
    echo "  [ERROR] Export folder not found: $EXPORT_DIR"
    exit 1
fi

if [ ! -f "$EXPORT_DIR/metadata.json" ]; then
    echo "  [ERROR] metadata.json not found in export folder"
    exit 1
fi

echo "  [OK] Export folder exists"
ls -la "$EXPORT_DIR" | head -10
echo ""

# Step 3: Check route files
echo "Step 3: Verifying route files..."
MISSING_ROUTES=0

check_route_file() {
    local api_name="$1"
    local route_file="$VM_PATH/src/api/$api_name/routes/$api_name.js"
    if [ ! -f "$route_file" ]; then
        echo "  [MISSING] $route_file"
        MISSING_ROUTES=$((MISSING_ROUTES + 1))
    else
        echo "  [OK] $route_file"
    fi
}

APIS=("customer" "device" "invoice" "subscription" "support-ticket" "remote-command" "mikrotik-device")
for api in "${APIS[@]}"; do
    check_route_file "$api"
done

if [ $MISSING_ROUTES -gt 0 ]; then
    echo "  [WARN] $MISSING_ROUTES route files are missing"
else
    echo "  [OK] All route files exist"
fi
echo ""

# Step 4: Check content type schemas
echo "Step 4: Verifying content type schemas..."
MISSING_SCHEMAS=0

check_schema() {
    local api_name="$1"
    local schema_file="$VM_PATH/src/api/$api_name/content-types/$api_name/schema.json"
    if [ ! -f "$schema_file" ]; then
        echo "  [MISSING] $schema_file"
        MISSING_SCHEMAS=$((MISSING_SCHEMAS + 1))
    else
        echo "  [OK] $schema_file"
    fi
}

for api in "${APIS[@]}"; do
    check_schema "$api"
done

if [ $MISSING_SCHEMAS -gt 0 ]; then
    echo "  [WARN] $MISSING_SCHEMAS schema files are missing"
else
    echo "  [OK] All schema files exist"
fi
echo ""

# Step 5: Import content types using strapi transfer
echo "Step 5: Importing content types..."
cd "$VM_PATH"

# Check if strapi transfer command exists
if npx strapi transfer --help > /dev/null 2>&1; then
    echo "  [OK] strapi transfer command is available"
    echo "  [ACTION] Running: npx strapi transfer --from $EXPORT_DIR"
    npx strapi transfer --from "$EXPORT_DIR" || {
        echo "  [ERROR] Import failed"
        echo "  [INFO] Trying alternative method..."
        # Alternative: Check if there's an import command
        if npx strapi import --help > /dev/null 2>&1; then
            echo "  [ACTION] Trying: npx strapi import -f $EXPORT_DIR"
            npx strapi import -f "$EXPORT_DIR" || {
                echo "  [ERROR] Alternative import also failed"
                echo "  [INFO] You may need to import manually via admin panel"
            }
        fi
    }
else
    echo "  [WARN] strapi transfer command not available"
    echo "  [INFO] Trying alternative import method..."
    
    # Try using the import-export plugin if available
    if [ -d "node_modules/strapi-plugin-import-export-entries" ]; then
        echo "  [INFO] Import-export plugin found"
        echo "  [INFO] Please import via admin panel: Settings -> Import/Export"
    else
        echo "  [INFO] No import plugin found"
        echo "  [ACTION] You need to:"
        echo "    1. Start Strapi: npm run develop"
        echo "    2. Access admin panel: http://localhost:1337/admin"
        echo "    3. Go to Content-Type Builder"
        echo "    4. Create content types manually OR install import plugin"
    fi
fi
echo ""

# Step 6: Verify import (if Strapi can be started briefly)
echo "Step 6: Verification checklist..."
echo "  After import, verify:"
echo "    1. Content types are visible in Content-Type Builder"
echo "    2. Permissions are configured in Users & Permissions"
echo "    3. Routes are accessible: /api/customers, /api/devices, etc."
echo ""

# Step 7: Create test script
echo "Step 7: Creating test script..."
cat > "$VM_PATH/TEST_AFTER_FIX.sh" << 'TESTEOF'
#!/bin/bash
BASE_URL="http://localhost:1337"

echo "Testing endpoints after fix..."
for endpoint in customers devices invoices subscriptions support-tickets remote-commands mikrotik-devices; do
    code=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/${endpoint}" 2>&1)
    case $code in
        200)
            echo "✅ ${endpoint}: OK"
            ;;
        401|403)
            echo "🔒 ${endpoint}: Registered (needs auth/permissions)"
            ;;
        404)
            echo "❌ ${endpoint}: NOT REGISTERED"
            ;;
        *)
            echo "⚠️  ${endpoint}: HTTP ${code}"
            ;;
    esac
done
TESTEOF

chmod +x "$VM_PATH/TEST_AFTER_FIX.sh"
echo "  [OK] Test script created: TEST_AFTER_FIX.sh"
echo ""

echo "=========================================="
echo "Fix Script Complete"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Start Strapi: cd $VM_PATH && npm run develop"
echo "2. Access admin panel: http://localhost:1337/admin"
echo "3. Verify content types in Content-Type Builder"
echo "4. Configure permissions in Settings -> Users & Permissions"
echo "5. Run test script: ./TEST_AFTER_FIX.sh"
echo ""

