#!/bin/bash

# Comprehensive API Test and Debug Script
# Usage: ./API_TEST_DEBUG.sh

VM_USER="sarnask8"
VM_IP="10.0.222.219"
BASE_URL="http://localhost:1337"

echo "=========================================="
echo "Strapi API Test and Debug"
echo "=========================================="
echo ""

# Test 1: Check if Strapi is running
echo "1. Checking if Strapi is running..."
if ps aux | grep -E '[s]trapi|node.*develop' > /dev/null; then
    echo "   ✅ Strapi is running"
    ps aux | grep -E '[s]trapi|node.*develop' | grep -v grep | head -2
else
    echo "   ❌ Strapi is NOT running"
    echo "   Start with: npm run develop"
    exit 1
fi
echo ""

# Test 2: Test default API endpoint
echo "2. Testing /api endpoint..."
API_RESPONSE=$(curl -s "${BASE_URL}/api" 2>&1)
if echo "$API_RESPONSE" | grep -q "error"; then
    echo "   ⚠️  Response: $API_RESPONSE"
else
    echo "   ✅ API responding"
    echo "   Response: $API_RESPONSE"
fi
echo ""

# Test 3: Test content type endpoints
echo "3. Testing content type endpoints..."
ENDPOINTS=("devices" "customers" "invoices" "subscriptions" "mikrotik-devices" "remote-commands" "support-tickets")

for endpoint in "${ENDPOINTS[@]}"; do
    echo "   Testing /api/${endpoint}..."
    RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}/api/${endpoint}" 2>&1)
    HTTP_CODE=$(echo "$RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
    BODY=$(echo "$RESPONSE" | grep -v "HTTP_CODE" | head -1)
    
    if [ "$HTTP_CODE" = "200" ]; then
        echo "      ✅ HTTP $HTTP_CODE - Working"
    elif [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ]; then
        echo "      ⚠️  HTTP $HTTP_CODE - Requires authentication (expected)"
    elif [ "$HTTP_CODE" = "404" ]; then
        echo "      ❌ HTTP $HTTP_CODE - Not found"
        echo "      Response: $BODY"
    else
        echo "      ⚠️  HTTP $HTTP_CODE"
        echo "      Response: $BODY"
    fi
done
echo ""

# Test 4: Test custom routes (should require auth)
echo "4. Testing custom routes..."
echo "   Testing /api/devices/1/status (should return 401/403)..."
STATUS_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}/api/devices/1/status" 2>&1)
STATUS_CODE=$(echo "$STATUS_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
if [ "$STATUS_CODE" = "401" ] || [ "$STATUS_CODE" = "403" ]; then
    echo "      ✅ HTTP $STATUS_CODE - Authentication required (correct)"
elif [ "$STATUS_CODE" = "404" ]; then
    echo "      ⚠️  HTTP $STATUS_CODE - Route not found"
else
    echo "      ⚠️  HTTP $STATUS_CODE"
fi
echo ""

# Test 5: Check route files
echo "5. Checking route files..."
ROUTE_FILES=$(find src/api -name "*.js" -path "*/routes/*" 2>/dev/null | wc -l)
echo "   Found $ROUTE_FILES route files"
if [ "$ROUTE_FILES" -gt 0 ]; then
    echo "   Route files:"
    find src/api -name "*.js" -path "*/routes/*" 2>/dev/null | sed 's/^/      /'
fi
echo ""

# Test 6: Check service files
echo "6. Checking service files..."
SERVICE_FILES=$(find src/api -name "*.js" -path "*/services/*" 2>/dev/null | wc -l)
echo "   Found $SERVICE_FILES service files"
echo ""

# Test 7: Check controller files
echo "7. Checking controller files..."
CONTROLLER_FILES=$(find src/api -name "*.js" -path "*/controllers/*" 2>/dev/null | wc -l)
echo "   Found $CONTROLLER_FILES controller files"
echo ""

# Test 8: Test admin panel
echo "8. Testing admin panel..."
ADMIN_RESPONSE=$(curl -s -I "${BASE_URL}/admin" | head -1)
if echo "$ADMIN_RESPONSE" | grep -q "200"; then
    echo "   ✅ Admin panel accessible"
else
    echo "   ⚠️  Admin panel: $ADMIN_RESPONSE"
fi
echo ""

echo "=========================================="
echo "Test Complete"
echo "=========================================="
echo ""
echo "Summary:"
echo "  - Default CRUD routes should return 200 or 401/403"
echo "  - Custom routes should return 401/403 without auth"
echo "  - If routes return 404, check route files and restart Strapi"
echo ""













