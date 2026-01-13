#!/bin/bash

# Manual Fix Script - Can run while Strapi is running (for file verification)
# For import, Strapi must be stopped separately

VM_PATH="$HOME/strapi-crm"
EXPORT_DIR="$VM_PATH/strapi-export"

echo "=========================================="
echo "Manual Strapi VM File Verification & Fix"
echo "=========================================="
echo ""

cd "$VM_PATH"

# Step 1: Verify all route files exist
echo "1. Verifying Route Files..."
echo "----------------------------"

ROUTE_FILES=(
    "src/api/customer/routes/customer.js"
    "src/api/device/routes/device.js"
    "src/api/device/routes/custom-device.js"
    "src/api/invoice/routes/invoice.js"
    "src/api/invoice/routes/custom-invoice.js"
    "src/api/subscription/routes/subscription.js"
    "src/api/subscription/routes/custom-subscription.js"
    "src/api/support-ticket/routes/support-ticket.js"
    "src/api/remote-command/routes/remote-command.js"
    "src/api/remote-command/routes/custom-remote-command.js"
    "src/api/mikrotik-device/routes/mikrotik-device.js"
    "src/api/mikrotik-device/routes/custom-mikrotik-device.js"
)

MISSING_ROUTES=0
for route_file in "${ROUTE_FILES[@]}"; do
    if [ -f "$route_file" ]; then
        echo "  ✅ $route_file"
    else
        echo "  ❌ MISSING: $route_file"
        MISSING_ROUTES=$((MISSING_ROUTES + 1))
    fi
done

if [ $MISSING_ROUTES -eq 0 ]; then
    echo "  [OK] All route files exist"
else
    echo "  [WARN] $MISSING_ROUTES route files are missing"
fi
echo ""

# Step 2: Verify all schema files exist
echo "2. Verifying Content Type Schemas..."
echo "-------------------------------------"

SCHEMA_FILES=(
    "src/api/customer/content-types/customer/schema.json"
    "src/api/device/content-types/device/schema.json"
    "src/api/invoice/content-types/invoice/schema.json"
    "src/api/subscription/content-types/subscription/schema.json"
    "src/api/support-ticket/content-types/support-ticket/schema.json"
    "src/api/remote-command/content-types/remote-command/schema.json"
    "src/api/mikrotik-device/content-types/mikrotik-device/schema.json"
)

MISSING_SCHEMAS=0
for schema_file in "${SCHEMA_FILES[@]}"; do
    if [ -f "$schema_file" ]; then
        echo "  ✅ $schema_file"
    else
        echo "  ❌ MISSING: $schema_file"
        MISSING_SCHEMAS=$((MISSING_SCHEMAS + 1))
    fi
done

if [ $MISSING_SCHEMAS -eq 0 ]; then
    echo "  [OK] All schema files exist"
else
    echo "  [WARN] $MISSING_SCHEMAS schema files are missing"
fi
echo ""

# Step 3: Verify export folder
echo "3. Verifying Export Folder..."
echo "------------------------------"

if [ -d "$EXPORT_DIR" ]; then
    echo "  ✅ Export folder exists: $EXPORT_DIR"
    if [ -f "$EXPORT_DIR/metadata.json" ]; then
        echo "  ✅ metadata.json exists"
    else
        echo "  ❌ metadata.json missing"
    fi
    
    for subdir in "configuration" "schemas" "entities" "links"; do
        if [ -d "$EXPORT_DIR/$subdir" ]; then
            file_count=$(find "$EXPORT_DIR/$subdir" -type f | wc -l)
            echo "  ✅ $subdir/ directory exists ($file_count files)"
        else
            echo "  ❌ $subdir/ directory missing"
        fi
    done
else
    echo "  ❌ Export folder missing: $EXPORT_DIR"
fi
echo ""

# Step 4: Check Strapi status
echo "4. Checking Strapi Status..."
echo "----------------------------"

if ps aux | grep -E '[s]trapi|node.*develop' > /dev/null 2>&1; then
    echo "  ⚠️  Strapi is running"
    echo "  [INFO] To import content types, Strapi must be stopped first"
    echo ""
    echo "  To stop Strapi:"
    echo "    - Find the process: ps aux | grep strapi"
    echo "    - Stop it: kill <PID>"
    echo "    - Or if running in terminal: Ctrl+C"
    echo ""
    echo "  Then run import:"
    echo "    npx strapi transfer --from strapi-export"
else
    echo "  ✅ Strapi is not running (good for import)"
    echo ""
    echo "  [ACTION] You can now run import:"
    echo "    npx strapi transfer --from strapi-export"
fi
echo ""

# Step 5: Summary and next steps
echo "=========================================="
echo "Summary & Next Steps"
echo "=========================================="
echo ""
echo "File Status:"
echo "  - Route files: $(( ${#ROUTE_FILES[@]} - MISSING_ROUTES ))/${#ROUTE_FILES[@]} exist"
echo "  - Schema files: $(( ${#SCHEMA_FILES[@]} - MISSING_SCHEMAS ))/${#SCHEMA_FILES[@]} exist"
echo ""

if [ $MISSING_ROUTES -eq 0 ] && [ $MISSING_SCHEMAS -eq 0 ]; then
    echo "✅ All files are in place!"
    echo ""
    echo "Next steps to fix 404 errors:"
    echo "  1. Stop Strapi (if running)"
    echo "  2. Import content types: npx strapi transfer --from strapi-export"
    echo "  3. Start Strapi: npm run develop"
    echo "  4. Access admin panel: http://localhost:1337/admin"
    echo "  5. Configure permissions: Settings -> Users & Permissions -> Roles -> Public"
    echo "  6. Test endpoints: curl http://localhost:1337/api/customers"
else
    echo "⚠️  Some files are missing"
    echo "  Please check the output above for missing files"
fi
echo ""

