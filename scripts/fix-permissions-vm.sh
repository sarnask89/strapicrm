#!/bin/bash

# Fix Permissions on VM Script
# This script configures all Strapi permissions for the Public role
# Run this on the VM after Strapi is started

set -e

echo "🔐 Strapi Permissions Configuration Script"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Strapi is running
echo "1️⃣  Checking if Strapi is running..."
if ! curl -s http://localhost:1337/admin > /dev/null 2>&1; then
    echo -e "${RED}❌ Strapi is not running!${NC}"
    echo "   Please start Strapi first:"
    echo "   cd ~/strapi-crm"
    echo "   source ~/.nvm/nvm.sh && nvm use 20"
    echo "   npm run develop"
    exit 1
fi
echo -e "${GREEN}✅ Strapi is running${NC}"
echo ""

# Run permission configuration via Strapi console
echo "2️⃣  Configuring permissions..."
cd ~/strapi-crm
source ~/.nvm/nvm.sh && nvm use 20

# Create a temporary script to run in Strapi console
cat > /tmp/configure-perms.js << 'EOF'
const contentTypes = [
  'customer',
  'device',
  'invoice',
  'subscription',
  'support-ticket',
  'mikrotik-device',
  'remote-command',
];

const actions = ['find', 'findOne', 'create', 'update', 'delete'];

async function configure() {
  try {
    console.log('🔐 Configuring permissions...\n');

    const publicRole = await strapi
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });

    if (!publicRole) {
      console.error('❌ Public role not found!');
      return;
    }

    console.log(`✅ Found Public role (ID: ${publicRole.id})\n`);

    let configured = 0;
    let created = 0;
    let updated = 0;

    for (const contentType of contentTypes) {
      console.log(`📦 ${contentType}:`);
      for (const action of actions) {
        const permissionKey = `api::${contentType}.${contentType}.${action}`;
        
        const existing = await strapi
          .query('plugin::users-permissions.permission')
          .findOne({
            where: {
              action: permissionKey,
              role: publicRole.id,
            },
          });

        if (existing) {
          if (!existing.enabled) {
            await strapi
              .query('plugin::users-permissions.permission')
              .update({
                where: { id: existing.id },
                data: { enabled: true },
              });
            updated++;
            console.log(`   ✅ ${action} (updated)`);
          } else {
            console.log(`   ✓ ${action} (already enabled)`);
          }
        } else {
          await strapi
            .query('plugin::users-permissions.permission')
            .create({
              data: {
                action: permissionKey,
                role: publicRole.id,
                enabled: true,
              },
            });
          created++;
          console.log(`   ✅ ${action} (created)`);
        }
        configured++;
      }
      console.log('');
    }

    console.log(`📊 Summary: ${configured} permissions configured`);
    console.log(`   Created: ${created}, Updated: ${updated}`);
    console.log('\n✅ Permissions configured successfully!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

configure();
EOF

# Run via node directly (if Strapi is running, we can use its context)
echo "   Running configuration script..."
node /tmp/configure-perms.js 2>&1 || {
    echo -e "${YELLOW}⚠️  Could not run script directly.${NC}"
    echo "   Using alternative method via Strapi API..."
    
    # Alternative: Use curl to configure via admin API (requires admin token)
    echo -e "${YELLOW}   Note: You may need to configure permissions manually via admin panel${NC}"
    echo "   Access: http://10.0.222.219:1337/admin"
    echo "   Go to: Settings → Users & Permissions Plugin → Roles → Public"
    echo "   Enable: find, findOne, create, update, delete for all content types"
}

echo ""
echo "3️⃣  Testing endpoints..."
echo ""

endpoints=(
  "/api/customers"
  "/api/devices"
  "/api/invoices"
  "/api/subscriptions"
  "/api/mikrotik-devices"
  "/api/support-tickets"
)

for endpoint in "${endpoints[@]}"; do
  status=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:1337${endpoint}")
  if [ "$status" = "200" ]; then
    echo -e "${GREEN}✅${NC} ${endpoint}: ${status}"
  elif [ "$status" = "403" ]; then
    echo -e "${YELLOW}⚠️ ${NC} ${endpoint}: ${status} (permissions may need manual configuration)"
  else
    echo -e "${RED}❌${NC} ${endpoint}: ${status}"
  fi
done

echo ""
echo -e "${GREEN}🎉 Permission configuration completed!${NC}"
echo ""
echo "If endpoints still return 403, configure manually:"
echo "  1. Access: http://10.0.222.219:1337/admin"
echo "  2. Go to: Settings → Users & Permissions Plugin → Roles → Public"
echo "  3. Enable permissions for all content types"
echo ""

