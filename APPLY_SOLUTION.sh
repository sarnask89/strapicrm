#!/bin/bash

# Apply Solution: Import Content Types and Fix 404 Errors
# Run this script on the VM

set -e

cd ~/strapi-crm

echo "=========================================="
echo "Applying Solution: Import Content Types"
echo "=========================================="
echo ""

# Step 1: Find and stop Strapi
echo "Step 1: Stopping Strapi..."
STRAPI_PID=$(ps aux | grep -E 'strapi|node.*develop' | grep -v grep | awk '{print $2}' | head -1)

if [ -n "$STRAPI_PID" ]; then
    echo "  Found Strapi process: $STRAPI_PID"
    echo "  Stopping..."
    kill $STRAPI_PID || true
    sleep 3
    
    # Verify it's stopped
    if ps -p $STRAPI_PID > /dev/null 2>&1; then
        echo "  Force killing..."
        kill -9 $STRAPI_PID || true
        sleep 2
    fi
    echo "  Strapi stopped"
else
    echo "  No Strapi process found"
fi
echo ""

# Step 2: Verify export folder
echo "Step 2: Verifying export folder..."
if [ -d "strapi-export" ] && [ -f "strapi-export/metadata.json" ]; then
    echo "  OK: Export folder exists"
    echo "  Files:"
    ls -la strapi-export/ | head -6
else
    echo "  ERROR: Export folder or metadata.json missing"
    exit 1
fi
echo ""

# Step 3: Import content types
echo "Step 3: Importing content types..."
echo "  Running: npx strapi transfer --from strapi-export"
echo "  (This may take a moment...)"
echo ""

npx strapi transfer --from strapi-export || {
    echo "  WARN: Import command had issues"
    echo "  Check output above for details"
}

echo ""
echo "  Import completed"
echo ""

# Step 4: Start Strapi in background
echo "Step 4: Starting Strapi..."
echo "  Starting in background (check strapi.log for output)"

nohup npm run develop > strapi.log 2>&1 &
STRAPI_NEW_PID=$!
echo "  Strapi starting (PID: $STRAPI_NEW_PID)"
echo "  Waiting for Strapi to initialize..."

# Wait for Strapi to start
sleep 10

# Check if it's responding
for i in {1..30}; do
    if curl -s http://localhost:1337/admin > /dev/null 2>&1; then
        echo "  OK: Strapi is responding"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "  WARN: Strapi may still be starting (check logs: tail -f strapi.log)"
    else
        sleep 2
    fi
done
echo ""

# Step 5: Test endpoints
echo "Step 5: Testing endpoints..."
echo "  (Give Strapi a few more seconds to fully load...)"
sleep 5

ENDPOINTS=("customers" "devices" "invoices" "subscriptions" "support-tickets" "remote-commands" "mikrotik-devices")

for endpoint in "${ENDPOINTS[@]}"; do
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:1337/api/${endpoint}" 2>/dev/null || echo "000")
    
    if [ "$CODE" = "200" ]; then
        echo "  [OK]   $endpoint: HTTP $CODE"
    elif [ "$CODE" = "404" ]; then
        echo "  [FAIL] $endpoint: HTTP $CODE (not registered)"
    elif [ "$CODE" = "401" ] || [ "$CODE" = "403" ]; then
        echo "  [AUTH] $endpoint: HTTP $CODE (registered, needs permissions)"
    else
        echo "  [WARN] $endpoint: HTTP $CODE"
    fi
done
echo ""

echo "=========================================="
echo "Solution Applied"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. If endpoints show 401/403, configure permissions:"
echo "   - Access: http://localhost:1337/admin"
echo "   - Go to: Settings → Users & Permissions Plugin → Roles → Public"
echo "   - Enable find/findOne for all content types"
echo ""
echo "2. Check Strapi logs: tail -f strapi.log"
echo "3. Test endpoints: curl http://localhost:1337/api/customers"
echo ""

