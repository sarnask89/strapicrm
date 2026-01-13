#!/bin/bash

# Automated Test -> Debug -> Research -> Apply -> Restart -> Test Loop
# Stops when all endpoints return 200 OK

VM_USER="sarnask8"
VM_IP="10.0.222.219"
VM_PATH="~/strapi-crm"
BASE_URL="http://localhost:1337"
MAX_ITERATIONS=10
ITERATION=0

# Content types to test
CONTENT_TYPES=("customers" "devices" "invoices" "subscriptions" "support-tickets" "remote-commands" "mikrotik-devices")

echo "=========================================="
echo "Strapi Test-Debug-Apply Loop"
echo "=========================================="
echo ""

test_endpoints() {
    echo "🔍 Testing API endpoints..."
    local all_ok=true
    
    for ct in "${CONTENT_TYPES[@]}"; do
        local response=$(ssh ${VM_USER}@${VM_IP} "curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/api/${ct}" 2>/dev/null)
        
        if [ "$response" = "200" ]; then
            echo "  ✅ /api/${ct} - OK (200)"
        else
            echo "  ❌ /api/${ct} - FAILED ($response)"
            all_ok=false
        fi
    done
    
    echo ""
    if [ "$all_ok" = true ]; then
        echo "✅ All endpoints working!"
        return 0
    else
        echo "❌ Some endpoints failed"
        return 1
    fi
}

debug_strapi() {
    echo "🐛 Debugging Strapi..."
    echo ""
    
    # Check if Strapi is running
    local running=$(ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && source ~/.nvm/nvm.sh && nvm use 20 && ps aux | grep -E '[n]ode.*strapi' | wc -l" 2>/dev/null)
    
    if [ "$running" -eq "0" ]; then
        echo "  ⚠️  Strapi is not running"
        return 1
    else
        echo "  ✅ Strapi is running"
    fi
    
    # Check database
    local db_exists=$(ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && [ -f .tmp/data.db ] && echo 'yes' || echo 'no'" 2>/dev/null)
    if [ "$db_exists" = "yes" ]; then
        echo "  ✅ Database exists"
    else
        echo "  ❌ Database not found"
        return 1
    fi
    
    # Check content types in schema
    echo "  🔍 Checking content types registration..."
    ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && source ~/.nvm/nvm.sh && nvm use 20 && node -e \"
        const db = require('better-sqlite3')('.tmp/data.db');
        const row = db.prepare('SELECT value FROM strapi_core_store_settings WHERE key = ?').get('strapi_content_types_schema');
        if (row) {
            const schema = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
            const ctCount = Object.keys(schema).filter(k => k.startsWith('api::')).length;
            console.log('    Registered content types: ' + ctCount);
            if (ctCount === 0) {
                process.exit(1);
            }
        } else {
            console.log('    ❌ No content types schema found');
            process.exit(1);
        }
        db.close();
    \"" 2>/dev/null
    
    if [ $? -ne 0 ]; then
        echo "  ❌ Content types not registered"
        return 1
    fi
    
    # Check permissions
    echo "  🔍 Checking public permissions..."
    ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && source ~/.nvm/nvm.sh && nvm use 20 && node -e \"
        const db = require('better-sqlite3')('.tmp/data.db');
        const publicRole = db.prepare('SELECT id FROM up_roles WHERE type = ?').get('public');
        if (publicRole) {
            const permCount = db.prepare('SELECT COUNT(*) as c FROM up_permissions_role_lnk WHERE role_id = ?').get(publicRole.id).c;
            console.log('    Public role permissions: ' + permCount);
            if (permCount === 0) {
                process.exit(1);
            }
        } else {
            console.log('    ❌ Public role not found');
            process.exit(1);
        }
        db.close();
    \"" 2>/dev/null
    
    if [ $? -ne 0 ]; then
        echo "  ❌ Permissions not configured"
        return 1
    fi
    
    echo ""
    return 0
}

apply_fixes() {
    echo "🔧 Applying fixes on VM..."
    echo ""
    
    # Stop Strapi
    echo "  1. Stopping Strapi..."
    ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && pkill -f 'strapi' || true" 2>/dev/null
    sleep 2
    
    # Ensure permissions are set
    echo "  2. Ensuring permissions are configured..."
    ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && source ~/.nvm/nvm.sh && nvm use 20 && node scripts/enable-public-perms.js 2>&1" 2>/dev/null
    
    # Check if content types need registration
    echo "  3. Checking content type registration..."
    ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && source ~/.nvm/nvm.sh && nvm use 20 && node -e \"
        const db = require('better-sqlite3')('.tmp/data.db');
        const row = db.prepare('SELECT value FROM strapi_core_store_settings WHERE key = ?').get('strapi_content_types_schema');
        if (!row) {
            console.log('    Running content type registration...');
            require('./scripts/register-db.js');
        } else {
            console.log('    Content types already registered');
        }
        db.close();
    \"" 2>/dev/null
    
    echo "  ✅ Fixes applied"
    echo ""
}

restart_strapi() {
    echo "🚀 Restarting Strapi..."
    echo ""
    
    # Kill existing Strapi
    ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && pkill -f 'strapi' || true" 2>/dev/null
    sleep 3
    
    # Start Strapi in background
    echo "  Starting Strapi..."
    ssh ${VM_USER}@${VM_IP} "cd ${VM_PATH} && source ~/.nvm/nvm.sh && nvm use 20 && nohup npm run develop > /tmp/strapi.log 2>&1 &" 2>/dev/null
    
    # Wait for Strapi to start
    echo "  Waiting for Strapi to start..."
    local max_wait=60
    local waited=0
    
    while [ $waited -lt $max_wait ]; do
        local response=$(ssh ${VM_USER}@${VM_IP} "curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/admin" 2>/dev/null)
        if [ "$response" = "200" ] || [ "$response" = "302" ]; then
            echo "  ✅ Strapi is ready (waited ${waited}s)"
            sleep 5  # Extra wait for routes to register
            return 0
        fi
        sleep 2
        waited=$((waited + 2))
        echo -n "."
    done
    
    echo ""
    echo "  ⚠️  Strapi may still be starting (waited ${waited}s)"
    return 0
}

# Main loop
while [ $ITERATION -lt $MAX_ITERATIONS ]; do
    ITERATION=$((ITERATION + 1))
    
    echo "=========================================="
    echo "Iteration $ITERATION of $MAX_ITERATIONS"
    echo "=========================================="
    echo ""
    
    # Test endpoints
    if test_endpoints; then
        echo ""
        echo "=========================================="
        echo "✅ SUCCESS! All endpoints are working!"
        echo "=========================================="
        exit 0
    fi
    
    echo ""
    
    # Debug
    if ! debug_strapi; then
        echo ""
        echo "🔍 Issues found during debugging"
        echo ""
        
        # Apply fixes
        apply_fixes
        
        # Restart Strapi
        restart_strapi
        
        echo ""
        echo "Waiting 10 seconds before next test..."
        sleep 10
    else
        echo "✅ Debug check passed - checking if Strapi needs restart..."
        restart_strapi
        sleep 10
    fi
    
    echo ""
done

echo ""
echo "=========================================="
echo "❌ Maximum iterations reached"
echo "=========================================="
exit 1

