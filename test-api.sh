#!/bin/bash

TOKEN="a7ade570a2f1cb4d2d71ad4dde9383f79e5c4a35d5393cf65bf83b3e8068f706e6747582cfc5207492fdc78239777bb9609d7b788d4278df0cb4b97e39f46fce9accb6d1df63c2192c31710f9ab6d6bd52cf0a90bfc2bb958da8946e1d8c2ce0d0edc4df8710f133dd27667a7c5c17e656ea7ed62ff096534b206f21a4b526ad"
BASE_URL="http://localhost:1337"

echo "=== Testing API Authentication ==="
echo ""

echo "1. Testing endpoint WITHOUT authentication (should return 401 or 404):"
curl -s -w "\nHTTP_CODE:%{http_code}\n" "$BASE_URL/api/mikrotik-devices/1/bridge-hosts"
echo ""

echo "2. Testing endpoint WITH authentication:"
curl -s -w "\nHTTP_CODE:%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/mikrotik-devices/1/bridge-hosts"
echo ""

echo "3. Testing device status endpoint WITH authentication:"
curl -s -w "\nHTTP_CODE:%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN" \
  "$BASE_URL/api/devices/1/status"
echo ""

echo "4. Testing invoice generate endpoint WITH authentication:"
curl -s -w "\nHTTP_CODE:%{http_code}\n" \
  -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"subscriptionId": 1}' \
  "$BASE_URL/api/invoices/generate"
echo ""

echo "5. Testing standard API endpoint (should work without auth if configured):"
curl -s -w "\nHTTP_CODE:%{http_code}\n" \
  "$BASE_URL/api/mikrotik-devices"
echo ""













