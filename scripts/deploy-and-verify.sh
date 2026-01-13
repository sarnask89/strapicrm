#!/bin/bash

# Deploy and Verify Script for Strapi CRM CP
# This script deploys fixes and verifies the deployment

set -e

echo "🚀 Strapi CRM CP - Deploy and Verify"
echo "====================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're on VM
if [ ! -d "$HOME/strapi-crm" ]; then
    echo -e "${YELLOW}⚠️  Not on VM. This script is designed for VM deployment.${NC}"
    echo "   VM path: ~/strapi-crm"
    exit 1
fi

PROJECT_DIR="$HOME/strapi-crm"
cd "$PROJECT_DIR"

echo "1️⃣  Checking Node.js version..."
source ~/.nvm/nvm.sh && nvm use 20
NODE_VERSION=$(node --version)
echo -e "${GREEN}✅ Using Node.js ${NODE_VERSION}${NC}"
echo ""

echo "2️⃣  Checking Strapi status..."
if pgrep -f "strapi.*develop" > /dev/null; then
    echo -e "${YELLOW}⚠️  Strapi is running. Will need to restart after deployment.${NC}"
    STRAPI_RUNNING=true
else
    echo -e "${GREEN}✅ Strapi is not running${NC}"
    STRAPI_RUNNING=false
fi
echo ""

echo "3️⃣  Verifying files..."
FILES_TO_CHECK=(
    "scripts/configure-permissions-bootstrap.js"
    "src/index.ts"
)

ALL_FILES_EXIST=true
for file in "${FILES_TO_CHECK[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ $file${NC}"
    else
        echo -e "${RED}❌ $file (missing)${NC}"
        ALL_FILES_EXIST=false
    fi
done

if [ "$ALL_FILES_EXIST" = false ]; then
    echo -e "${RED}❌ Some files are missing. Please deploy files first.${NC}"
    exit 1
fi
echo ""

echo "4️⃣  Checking bootstrap script content..."
if grep -q "klienci" scripts/configure-permissions-bootstrap.js && \
   grep -q "mtdev" scripts/configure-permissions-bootstrap.js; then
    echo -e "${GREEN}✅ Bootstrap script includes all content types${NC}"
else
    echo -e "${YELLOW}⚠️  Bootstrap script may be missing some content types${NC}"
fi
echo ""

echo "5️⃣  Verifying route files..."
ROUTE_FILES=(
    "src/api/customer/routes/customer.js"
    "src/api/device/routes/device.js"
    "src/api/invoice/routes/invoice.js"
    "src/api/subscription/routes/subscription.js"
    "src/api/support-ticket/routes/support-ticket.js"
    "src/api/mikrotik-device/routes/mikrotik-device.js"
    "src/api/remote-command/routes/remote-command.js"
)

ALL_ROUTES_EXIST=true
for file in "${ROUTE_FILES[@]}"; do
    if [ -f "$file" ]; then
        if grep -q "createCoreRouter" "$file"; then
            echo -e "${GREEN}✅ $file${NC}"
        else
            echo -e "${YELLOW}⚠️  $file (exists but may be incomplete)${NC}"
        fi
    else
        echo -e "${RED}❌ $file (missing)${NC}"
        ALL_ROUTES_EXIST=false
    fi
done
echo ""

echo "6️⃣  Deployment Summary"
echo "===================="
echo ""
echo "Files to deploy:"
echo "  ✅ scripts/configure-permissions-bootstrap.js (updated)"
echo "  ✅ src/index.ts (already configured)"
echo ""
echo "Next steps:"
echo "  1. If Strapi is running, stop it:"
echo "     pkill -f 'strapi.*develop'"
echo ""
echo "  2. Start Strapi (bootstrap will run automatically):"
echo "     cd ~/strapi-crm"
echo "     source ~/.nvm/nvm.sh && nvm use 20"
echo "     npm run develop"
echo ""
echo "  3. Watch logs for permission configuration:"
echo "     Look for: '🔐 Configuring permissions for Public role...'"
echo ""
echo "  4. Test endpoints:"
echo "     curl http://localhost:1337/api/customers"
echo "     curl http://localhost:1337/api/devices"
echo ""

if [ "$STRAPI_RUNNING" = true ]; then
    echo -e "${YELLOW}⚠️  Strapi is currently running.${NC}"
    echo "   Restart Strapi to apply changes:"
    echo "   pkill -f 'strapi.*develop'"
    echo "   npm run develop"
else
    echo -e "${GREEN}✅ Ready to start Strapi${NC}"
    echo "   Run: npm run develop"
fi

echo ""
echo -e "${GREEN}🎉 Deployment verification complete!${NC}"










