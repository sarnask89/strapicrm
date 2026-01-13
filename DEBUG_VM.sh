#!/bin/bash

# Comprehensive Debug Script for Strapi on VM
# Usage: ./DEBUG_VM.sh

BASE_URL="http://localhost:1337"
VM_PATH="$HOME/strapi-crm"

cd "$VM_PATH"

echo "=========================================="
echo "Strapi VM Debug Report"
echo "Date: $(date)"
echo "=========================================="
echo ""

# 1. Check Strapi Status
echo "1. STRAPI STATUS"
echo "----------------"
if ps aux | grep -E '[s]trapi|node.*develop' > /dev/null 2>&1; then
    echo "  ✅ Strapi is running"
    echo "  Processes:"
    ps aux | grep -E '[s]trapi|node.*develop' | grep -v grep | head -3 | awk '{print "    PID " $2 ": " $11 " " $12 " " $13}'
else
    echo "  ❌ Strapi is NOT running"
fi
echo ""

# 2. Check Admin Panel
echo "2. ADMIN PANEL CHECK"
echo "--------------------"
ADMIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/admin" 2>&1)
if [ "$ADMIN_CODE" = "200" ]; then
    echo "  ✅ Admin panel accessible (HTTP $ADMIN_CODE)"
    echo "  URL: http://localhost:1337/admin"
else
    echo "  ⚠️  Admin panel returned HTTP $ADMIN_CODE"
fi
echo ""

# 3. Test API Endpoints
echo "3. API ENDPOINTS STATUS"
echo "-----------------------"
ENDPOINTS=("customers" "devices" "invoices" "subscriptions" "support-tickets" "remote-commands" "mikrotik-devices")

for endpoint in "${ENDPOINTS[@]}"; do
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/${endpoint}" 2>&1)
    case $CODE in
        200)
            echo "  ✅ $endpoint: HTTP $CODE (Working)"
            ;;
        401|403)
            echo "  🔒 $endpoint: HTTP $CODE (Registered, needs auth/permissions)"
            ;;
        404)
            echo "  ❌ $endpoint: HTTP $CODE (NOT REGISTERED)"
            ;;
        *)
            echo "  ⚠️  $endpoint: HTTP $CODE"
            ;;
    esac
done
echo ""

# 4. Check Route Files
echo "4. ROUTE FILES"
echo "--------------"
ROUTE_COUNT=$(ls -1 src/api/*/routes/*.js 2>/dev/null | wc -l)
if [ "$ROUTE_COUNT" -gt 0 ]; then
    echo "  ✅ Found $ROUTE_COUNT route files"
    echo "  Sample files:"
    ls -1 src/api/*/routes/*.js 2>/dev/null | head -5 | sed 's/^/    /'
else
    echo "  ❌ No route files found"
fi
echo ""

# 5. Check Schema Files
echo "5. SCHEMA FILES"
echo "---------------"
SCHEMA_COUNT=$(find src/api -name "schema.json" 2>/dev/null | wc -l)
if [ "$SCHEMA_COUNT" -gt 0 ]; then
    echo "  ✅ Found $SCHEMA_COUNT schema files"
else
    echo "  ❌ No schema files found"
fi
echo ""

# 6. Check Export Folder
echo "6. EXPORT FOLDER"
echo "----------------"
if [ -d "strapi-export" ]; then
    echo "  ✅ Export folder exists"
    if [ -f "strapi-export/metadata.json" ]; then
        echo "  ✅ metadata.json exists"
    else
        echo "  ❌ metadata.json missing"
    fi
    
    for subdir in "configuration" "schemas" "entities" "links"; do
        if [ -d "strapi-export/$subdir" ]; then
            COUNT=$(find "strapi-export/$subdir" -type f 2>/dev/null | wc -l)
            echo "  ✅ $subdir/ exists ($COUNT files)"
        else
            echo "  ❌ $subdir/ missing"
        fi
    done
else
    echo "  ❌ Export folder missing"
fi
echo ""

# 7. Test Custom Routes
echo "7. CUSTOM ROUTES TEST"
echo "---------------------"
echo "  Testing /api/devices/1/status..."
CUSTOM_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/devices/1/status" 2>&1)
case $CUSTOM_CODE in
    200|201)
        echo "  ✅ Custom route working (HTTP $CUSTOM_CODE)"
        ;;
    401|403)
        echo "  🔒 Custom route registered, needs auth (HTTP $CUSTOM_CODE)"
        ;;
    404)
        echo "  ❌ Custom route not found (HTTP $CUSTOM_CODE)"
        ;;
    *)
        echo "  ⚠️  Custom route returned HTTP $CUSTOM_CODE"
        ;;
esac
echo ""

# 8. Summary and Recommendations
echo "=========================================="
echo "SUMMARY & RECOMMENDATIONS"
echo "=========================================="
echo ""

# Count 404s
FOUR_OH_FOURS=0
for endpoint in "${ENDPOINTS[@]}"; do
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/api/${endpoint}" 2>&1)
    if [ "$CODE" = "404" ]; then
        FOUR_OH_FOURS=$((FOUR_OH_FOURS + 1))
    fi
done

if [ $FOUR_OH_FOURS -eq ${#ENDPOINTS[@]} ]; then
    echo "❌ ALL endpoints return 404"
    echo ""
    echo "ACTION REQUIRED:"
    echo "  1. Stop Strapi: kill \$(ps aux | grep strapi | grep -v grep | awk '{print \$2}')"
    echo "  2. Import content types: npx strapi transfer --from strapi-export"
    echo "  3. Start Strapi: npm run develop"
    echo "  4. Configure permissions in admin panel"
elif [ $FOUR_OH_FOURS -gt 0 ]; then
    echo "⚠️  Some endpoints return 404 ($FOUR_OH_FOURS/${#ENDPOINTS[@]})"
    echo ""
    echo "ACTION: Import missing content types"
else
    echo "✅ All endpoints are registered"
    echo ""
    echo "If endpoints return 401/403, configure permissions:"
    echo "  Settings → Users & Permissions Plugin → Roles → Public"
fi

echo ""
echo "=========================================="

