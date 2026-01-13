#!/bin/bash

# Simple Strapi API Test Script for VM (Non-interactive)
# Usage: ./TEST_API_SIMPLE.sh [base_url]

BASE_URL="${1:-http://localhost:1337}"

echo "=========================================="
echo "Strapi API Test and Debug"
echo "Base URL: ${BASE_URL}"
echo "Date: $(date)"
echo "=========================================="
echo ""

# Check if Strapi is running
echo "1. Checking if Strapi is running..."
if ps aux | grep -E '[s]trapi|node.*develop|node.*start' > /dev/null 2>&1; then
    echo "   [OK] Strapi process is running"
    ps aux | grep -E '[s]trapi|node.*develop|node.*start' | grep -v grep | head -2
else
    echo "   [FAIL] Strapi process is NOT running"
    exit 1
fi
echo ""

# Check admin panel
echo "2. Checking admin panel..."
ADMIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/admin" 2>&1)
if [ "$ADMIN_CODE" = "200" ]; then
    echo "   [OK] Admin panel accessible (HTTP $ADMIN_CODE)"
else
    echo "   [WARN] Admin panel returned HTTP $ADMIN_CODE"
fi
echo ""

# Test endpoints
echo "3. Testing API endpoints..."
ENDPOINTS=(
    "customers:/api/customers"
    "devices:/api/devices"
    "invoices:/api/invoices"
    "subscriptions:/api/subscriptions"
    "support-tickets:/api/support-tickets"
    "remote-commands:/api/remote-commands"
    "mikrotik-devices:/api/mikrotik-devices"
)

for endpoint_pair in "${ENDPOINTS[@]}"; do
    IFS=':' read -r name path <<< "$endpoint_pair"
    RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}${path}?pagination[limit]=1" 2>&1)
    HTTP_CODE=$(echo "$RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
    
    if [ "$HTTP_CODE" = "200" ]; then
        echo "   [OK] $name - HTTP $HTTP_CODE"
    elif [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ]; then
        echo "   [AUTH] $name - HTTP $HTTP_CODE (requires authentication)"
    elif [ "$HTTP_CODE" = "404" ]; then
        echo "   [FAIL] $name - HTTP $HTTP_CODE (not found)"
    else
        echo "   [WARN] $name - HTTP $HTTP_CODE"
    fi
done
echo ""

# Test custom routes
echo "4. Testing custom routes..."
CUSTOM_ROUTES=(
    "Device Status:/api/devices/1/status:GET"
    "Device Bandwidth:/api/devices/1/bandwidth:GET"
    "DHCP Leases:/api/mikrotik-devices/1/dhcp-leases:GET"
    "Bridge Hosts:/api/mikrotik-devices/1/bridge-hosts:GET"
    "Generate Invoice:/api/invoices/generate:POST"
)

for route_info in "${CUSTOM_ROUTES[@]}"; do
    IFS=':' read -r name path method <<< "$route_info"
    if [ "$method" = "POST" ]; then
        RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X POST -H "Content-Type: application/json" -d '{}' "${BASE_URL}${path}" 2>&1)
    else
        RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}${path}" 2>&1)
    fi
    HTTP_CODE=$(echo "$RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
    
    if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "201" ]; then
        echo "   [OK] $name - HTTP $HTTP_CODE"
    elif [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ]; then
        echo "   [AUTH] $name - HTTP $HTTP_CODE (requires authentication)"
    elif [ "$HTTP_CODE" = "404" ]; then
        echo "   [FAIL] $name - HTTP $HTTP_CODE (route not found)"
    elif [ "$HTTP_CODE" = "400" ]; then
        echo "   [WARN] $name - HTTP $HTTP_CODE (bad request - may need valid data)"
    else
        echo "   [WARN] $name - HTTP $HTTP_CODE"
    fi
done
echo ""

# Check route files
echo "5. Checking route files..."
ROUTE_COUNT=$(find src/api -name "*.js" -path "*/routes/*" 2>/dev/null | wc -l)
if [ "$ROUTE_COUNT" -gt 0 ]; then
    echo "   [OK] Found $ROUTE_COUNT route files"
    find src/api -name "*.js" -path "*/routes/*" 2>/dev/null | while read -r file; do
        echo "      - $(basename "$file")"
    done
else
    echo "   [FAIL] No route files found"
fi
echo ""

echo "=========================================="
echo "Test Complete"
echo "=========================================="

