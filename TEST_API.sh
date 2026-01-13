#!/bin/bash

# Test and Debug API endpoints on VM
# Usage: ./TEST_API.sh

VM_USER="sarnask8"
VM_IP="10.0.222.219"
BASE_URL="http://${VM_IP}:1337"

echo "=========================================="
echo "Strapi API Test and Debug"
echo "=========================================="
echo ""

# Test 1: Check if Strapi is running
echo "1. Checking if Strapi is running..."
if curl -s -f "${BASE_URL}/admin" > /dev/null 2>&1; then
    echo "   ✅ Strapi is running"
else
    echo "   ❌ Strapi is not responding"
    exit 1
fi
echo ""

# Test 2: Test default API endpoint
echo "2. Testing /api endpoint..."
API_RESPONSE=$(curl -s "${BASE_URL}/api")
echo "   Response: $API_RESPONSE"
echo ""

# Test 3: Test content types endpoints (should work if routes are registered)
echo "3. Testing content type endpoints..."
echo "   Testing /api/devices..."
DEVICES_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}/api/devices")
HTTP_CODE=$(echo "$DEVICES_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
BODY=$(echo "$DEVICES_RESPONSE" | grep -v "HTTP_CODE")
echo "   HTTP Code: $HTTP_CODE"
echo "   Response: $BODY"
echo ""

echo "   Testing /api/customers..."
CUSTOMERS_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}/api/customers")
CUSTOMERS_CODE=$(echo "$CUSTOMERS_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
CUSTOMERS_BODY=$(echo "$CUSTOMERS_RESPONSE" | grep -v "HTTP_CODE")
echo "   HTTP Code: $CUSTOMERS_CODE"
echo "   Response: $CUSTOMERS_BODY"
echo ""

# Test 4: Test custom routes (require auth)
echo "4. Testing custom routes (should require auth)..."
echo "   Testing /api/devices/1/status (should return 401/403)..."
STATUS_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}/api/devices/1/status")
STATUS_CODE=$(echo "$STATUS_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
STATUS_BODY=$(echo "$STATUS_RESPONSE" | grep -v "HTTP_CODE")
echo "   HTTP Code: $STATUS_CODE"
echo "   Response: $STATUS_BODY"
echo ""

# Test 5: Check what routes Strapi has registered
echo "5. Checking Strapi process output for route registration..."
echo "   (This would require checking logs or process output)"
echo ""

# Test 6: Test admin authentication
echo "6. Testing admin panel accessibility..."
ADMIN_RESPONSE=$(curl -s -I "${BASE_URL}/admin" | head -1)
echo "   $ADMIN_RESPONSE"
echo ""

echo "=========================================="
echo "Test Complete"
echo "=========================================="
echo ""
echo "Summary:"
echo "  - If /api returns 404, default routes may not be registered"
echo "  - If /api/devices returns 404, content type routes may be missing"
echo "  - Custom routes should return 401/403 without authentication"
echo ""













