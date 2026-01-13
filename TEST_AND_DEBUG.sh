#!/bin/bash

# Test and Debug script for Strapi on VM
# Usage: ./TEST_AND_DEBUG.sh

VM_USER="sarnask8"
VM_IP="10.0.222.219"
VM_PATH="~/strapi-crm"

echo "=========================================="
echo "Strapi Test and Debug"
echo "=========================================="
echo ""

# 1. Check if Strapi is running
echo "1. Checking if Strapi is running..."
PROCESS=$(ssh ${VM_USER}@${VM_IP} "ps aux | grep -E '(strapi|node.*develop)' | grep -v grep")
if [ -z "$PROCESS" ]; then
    echo "   ❌ Strapi is NOT running"
else
    echo "   ✅ Strapi is running:"
    echo "   $PROCESS"
fi
echo ""

# 2. Check port 1337
echo "2. Checking port 1337..."
PORT_CHECK=$(ssh ${VM_USER}@${VM_IP} "sudo lsof -i :1337 2>&1 | head -2")
if [ -z "$PORT_CHECK" ] || echo "$PORT_CHECK" | grep -q "cannot open"; then
    echo "   ❌ Port 1337 is not in use"
else
    echo "   ✅ Port 1337 is in use:"
    echo "   $PORT_CHECK"
fi
echo ""

# 3. Test API endpoint
echo "3. Testing API endpoint..."
API_RESPONSE=$(ssh ${VM_USER}@${VM_IP} "curl -s -w '\nHTTP_CODE:%{http_code}' http://localhost:1337/api 2>&1")
HTTP_CODE=$(echo "$API_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
BODY=$(echo "$API_RESPONSE" | grep -v "HTTP_CODE")

if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ]; then
    echo "   ✅ API is responding (HTTP $HTTP_CODE)"
    echo "   Response: $BODY"
else
    echo "   ❌ API is not responding (HTTP $HTTP_CODE)"
    echo "   Response: $API_RESPONSE"
fi
echo ""

# 4. Check logs
echo "4. Checking recent logs..."
LOG_OUTPUT=$(ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && tail -30 /tmp/strapi-crm.log 2>&1 || tail -30 strapi.log 2>&1 || echo 'No log file found'")
echo "$LOG_OUTPUT"
echo ""

# 5. Check for errors in logs
echo "5. Checking for errors in logs..."
ERRORS=$(ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && (tail -100 /tmp/strapi-crm.log 2>/dev/null || tail -100 strapi.log 2>/dev/null || echo '') | grep -i 'error\|exception\|failed' | tail -10")
if [ -z "$ERRORS" ]; then
    echo "   ✅ No recent errors found"
else
    echo "   ⚠️  Recent errors:"
    echo "$ERRORS"
fi
echo ""

# 6. Check Node.js version
echo "6. Checking Node.js version..."
NODE_VERSION=$(ssh ${VM_USER}@${VM_IP} "source ~/.nvm/nvm.sh && nvm use 20 >/dev/null 2>&1 && node --version")
echo "   Node.js: $NODE_VERSION"
echo ""

# 7. Check project files
echo "7. Checking project structure..."
FILES_CHECK=$(ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && echo 'Routes:' && ls -1 src/api/*/routes/*.js 2>/dev/null | wc -l && echo 'Services:' && ls -1 src/api/*/services/*.js 2>/dev/null | wc -l && echo 'Controllers:' && ls -1 src/api/*/controllers/*.js 2>/dev/null | wc -l")
echo "$FILES_CHECK"
echo ""

# 8. Test specific endpoints
echo "8. Testing specific endpoints..."
echo "   Testing /api/devices..."
DEVICES_RESPONSE=$(ssh ${VM_USER}@${VM_IP} "curl -s -w '\nHTTP_CODE:%{http_code}' http://localhost:1337/api/devices 2>&1")
DEVICES_CODE=$(echo "$DEVICES_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
if [ "$DEVICES_CODE" = "200" ] || [ "$DEVICES_CODE" = "401" ] || [ "$DEVICES_CODE" = "403" ]; then
    echo "   ✅ /api/devices responding (HTTP $DEVICES_CODE)"
else
    echo "   ❌ /api/devices not responding (HTTP $DEVICES_CODE)"
fi
echo ""

echo "=========================================="
echo "Test Complete"
echo "=========================================="
echo ""
echo "To start Strapi manually:"
echo "  ssh ${VM_USER}@${VM_IP}"
echo "  cd ${VM_PATH}"
echo "  source ~/.nvm/nvm.sh"
echo "  nvm use 20"
echo "  npm run develop"
echo ""

