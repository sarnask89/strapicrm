#!/bin/bash

# Comprehensive Strapi API Test and Debug Script for VM
# Usage: ./TEST_AND_DEBUG_VM.sh [base_url]
# Example: ./TEST_AND_DEBUG_VM.sh http://localhost:1337

set -e

# Configuration
BASE_URL="${1:-http://localhost:1337}"
VM_USER="${VM_USER:-sarnask8}"
VM_IP="${VM_IP:-10.0.222.219}"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

# Counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0
WARNING_TESTS=0

# Helper functions
log_info() {
    echo -e "${CYAN}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
    ((PASSED_TESTS++))
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
    ((FAILED_TESTS++))
}

log_warning() {
    echo -e "${YELLOW}[⚠]${NC} $1"
    ((WARNING_TESTS++))
}

log_section() {
    echo -e "\n${MAGENTA}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${MAGENTA}$1${NC}"
    echo -e "${MAGENTA}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

test_endpoint() {
    local name="$1"
    local path="$2"
    local method="${3:-GET}"
    local expected_status="${4:-200}"
    local data="${5:-}"
    
    ((TOTAL_TESTS++))
    
    log_info "Testing: $name"
    log_info "  ${method} ${BASE_URL}${path}"
    
    local curl_cmd="curl -s -w \"\\nHTTP_CODE:%{http_code}\" -X ${method}"
    
    if [ -n "$data" ]; then
        curl_cmd="${curl_cmd} -H \"Content-Type: application/json\" -d '${data}'"
    fi
    
    curl_cmd="${curl_cmd} \"${BASE_URL}${path}\""
    
    local response
    response=$(eval "$curl_cmd" 2>&1)
    local http_code
    http_code=$(echo "$response" | grep "HTTP_CODE" | cut -d: -f2 || echo "000")
    local body
    body=$(echo "$response" | grep -v "HTTP_CODE" || echo "")
    
    # Check if we got a valid HTTP code
    if [ "$http_code" = "000" ] || [ -z "$http_code" ]; then
        log_error "$name - Connection failed or invalid response"
        echo "  Response: $response"
        return 1
    fi
    
    # Check status code
    if [ "$http_code" = "$expected_status" ] || [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
        log_success "$name - HTTP $http_code"
        if [ -n "$body" ] && echo "$body" | grep -q "data"; then
            local count
            count=$(echo "$body" | grep -o '"id"' | wc -l || echo "0")
            if [ "$count" -gt 0 ]; then
                log_info "  Found $count record(s)"
            fi
        fi
        return 0
    elif [ "$http_code" = "401" ] || [ "$http_code" = "403" ]; then
        log_warning "$name - HTTP $http_code (Authentication required - expected for protected routes)"
        return 2
    elif [ "$http_code" = "404" ]; then
        log_error "$name - HTTP 404 (Route not found)"
        echo "  Response: $body" | head -3
        return 1
    else
        log_warning "$name - HTTP $http_code (Unexpected status)"
        echo "  Response: $body" | head -3
        return 2
    fi
}

# Print header
clear
echo -e "${BLUE}"
echo "╔══════════════════════════════════════════════════════════════════════════════╗"
echo "║         Strapi API Test and Debug Suite - strapi-crm-cp                     ║"
echo "╚══════════════════════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
log_info "Base URL: ${BASE_URL}"
log_info "Date: $(date)"
echo ""

# Section 1: Check Strapi Status
log_section "1. Strapi Service Status Check"

if ps aux | grep -E '[s]trapi|node.*develop|node.*start' > /dev/null 2>&1; then
    log_success "Strapi process is running"
    ps aux | grep -E '[s]trapi|node.*develop|node.*start' | grep -v grep | head -2 | while read -r line; do
        log_info "  $line"
    done
else
    log_error "Strapi process is NOT running"
    log_info "  Start with: npm run develop"
    log_info "  Or check: pm2 status"
    exit 1
fi

# Check if admin panel is accessible
log_info "Checking admin panel accessibility..."
if curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/admin" | grep -q "200"; then
    log_success "Admin panel is accessible"
else
    log_warning "Admin panel may not be accessible (this is OK if Strapi is starting)"
fi

# Section 2: Check Route Files
log_section "2. Route Files Verification"

ROUTE_FILES=$(find src/api -name "*.js" -path "*/routes/*" 2>/dev/null | wc -l)
if [ "$ROUTE_FILES" -gt 0 ]; then
    log_success "Found $ROUTE_FILES route files"
    log_info "Route files:"
    find src/api -name "*.js" -path "*/routes/*" 2>/dev/null | while read -r file; do
        log_info "  ✓ $(basename "$file")"
    done
else
    log_error "No route files found in src/api"
fi

# Section 3: Test Default CRUD Endpoints
log_section "3. Default CRUD Endpoints Test"

# Test each endpoint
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
    test_endpoint "List $name" "$path?pagination[limit]=5" "GET" "200"
done

# Section 4: Test Custom Device Routes
log_section "4. Custom Device Routes Test"

# Try with ID=1 (may need to adjust based on actual data)
test_endpoint "Device Status" "/api/devices/1/status" "GET" "200,401,403"
test_endpoint "Device Bandwidth" "/api/devices/1/bandwidth" "GET" "200,401,403"
test_endpoint "Device Health" "/api/devices/1/health" "GET" "200,401,403"

# Section 5: Test Custom MikroTik Device Routes
log_section "5. Custom MikroTik Device Routes Test"

test_endpoint "Bridge Hosts" "/api/mikrotik-devices/1/bridge-hosts" "GET" "200,401,403"
test_endpoint "DHCP Leases" "/api/mikrotik-devices/1/dhcp-leases" "GET" "200,401,403"
test_endpoint "DHCP Lease Print" "/api/mikrotik-devices/1/dhcp-lease-print" "GET" "200,401,403"
test_endpoint "Ping" "/api/mikrotik-devices/1/ping" "POST" "200,400,401,403" '{"target":"8.8.8.8","count":3}'
test_endpoint "ARP Ping" "/api/mikrotik-devices/1/arp-ping" "POST" "200,400,401,403" '{"target":"192.168.1.1","interface":"bridge","count":3}'
test_endpoint "Generate Radius Config" "/api/mikrotik-devices/1/generate-radius-config" "POST" "200,400,401,403" '{"userData":{"username":"test"},"applyConfig":false}'

# Section 6: Test Custom Subscription Routes
log_section "6. Custom Subscription Routes Test"

test_endpoint "Activate Subscription" "/api/subscriptions/1/activate" "POST" "200,400,401,403" '{}'
test_endpoint "Deactivate Subscription" "/api/subscriptions/1/deactivate" "POST" "200,400,401,403" '{}'
test_endpoint "Modify Subscription" "/api/subscriptions/1/modify" "POST" "200,400,401,403" '{"plan":"premium"}'

# Section 7: Test Custom Invoice Routes
log_section "7. Custom Invoice Routes Test"

test_endpoint "Generate Invoice" "/api/invoices/generate" "POST" "200,201,400,401,403" '{"customerId":1,"amount":100.00}'
test_endpoint "Process Payment" "/api/invoices/1/process-payment" "POST" "200,400,401,403" '{"amount":50.00}'
test_endpoint "Outstanding Balance" "/api/invoices/customer/1/outstanding" "GET" "200,401,403"

# Section 8: Test Custom Remote Command Routes
log_section "8. Custom Remote Command Routes Test"

test_endpoint "Execute Remote Command" "/api/remote-commands/1/execute" "POST" "200,400,401,403" '{}'

# Section 9: Test Authentication Requirements
log_section "9. Authentication Requirements Test"

log_info "Testing if protected routes properly require authentication..."
# Test a protected route without auth (should get 401/403)
response=$(curl -s -w "\nHTTP_CODE:%{http_code}" "${BASE_URL}/api/devices/1/status" 2>&1)
auth_code=$(echo "$response" | grep "HTTP_CODE" | cut -d: -f2)
if [ "$auth_code" = "401" ] || [ "$auth_code" = "403" ]; then
    log_success "Protected routes correctly require authentication (HTTP $auth_code)"
else
    log_warning "Protected route returned HTTP $auth_code (expected 401/403)"
fi

# Section 10: Summary
log_section "10. Test Summary"

echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}Test Results:${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "Total Tests:     ${BLUE}${TOTAL_TESTS}${NC}"
echo -e "✅ Passed:       ${GREEN}${PASSED_TESTS}${NC}"
echo -e "❌ Failed:       ${RED}${FAILED_TESTS}${NC}"
echo -e "⚠️  Warnings:     ${YELLOW}${WARNING_TESTS}${NC}"
echo ""

if [ "$TOTAL_TESTS" -gt 0 ]; then
    success_rate=$((PASSED_TESTS * 100 / TOTAL_TESTS))
    echo -e "Success Rate:    ${BLUE}${success_rate}%${NC}"
fi
echo ""

# Troubleshooting tips
echo -e "${YELLOW}Troubleshooting Tips:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. If endpoints return 404:"
echo "   • Check that content types are imported in Strapi admin"
echo "   • Verify route files exist in src/api/*/routes/"
echo "   • Restart Strapi: npm run develop"
echo ""
echo "2. If endpoints return 401/403:"
echo "   • This is expected for protected routes without authentication"
echo "   • To test with auth, get a JWT token and use:"
echo "     curl -H \"Authorization: Bearer <token>\" ${BASE_URL}/api/..."
echo ""
echo "3. If routes exist but return 404:"
echo "   • Check Strapi logs for route registration errors"
echo "   • Verify route file syntax is correct"
echo "   • Ensure Strapi was restarted after adding routes"
echo ""
echo "4. To check Strapi logs:"
echo "   • If using PM2: pm2 logs strapi"
echo "   • If running directly: Check console output"
echo "   • Check strapi.log file if logging is enabled"
echo ""

if [ "$FAILED_TESTS" -eq 0 ] && [ "$WARNING_TESTS" -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
elif [ "$FAILED_TESTS" -eq 0 ]; then
    echo -e "${YELLOW}⚠️  Some tests had warnings (may be expected for endpoints requiring specific data)${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed - review the output above for details${NC}"
    exit 1
fi

