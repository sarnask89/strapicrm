#!/bin/bash
# Deploy Frontend Fixes to VM using sshpass
# Usage: ./deploy-frontend-fixes.sh

set -e

VM_USER="sarnask8"
VM_HOST="10.0.222.219"
VM_PASS="1234qwer"
VM_PATH="~/strapi-crm"
LOCAL_PATH="/media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp"

echo "=========================================="
echo "Deploying Frontend Fixes to VM"
echo "=========================================="
echo ""

cd "$LOCAL_PATH"

# Check if sshpass is available
if ! command -v sshpass &> /dev/null; then
    echo "❌ sshpass not found. Installing..."
    sudo apt-get update -qq && sudo apt-get install -y sshpass
fi

# Check if files exist
echo "Checking files to deploy..."
FILES=(
  "snms-frontend/snms-cmr/src/app/[locale]/devices/page.tsx"
  "snms-frontend/snms-cmr/src/app/[locale]/subscriptions/page.tsx"
  "snms-frontend/snms-cmr/src/app/[locale]/invoices/page.tsx"
  "snms-frontend/snms-cmr/src/app/[locale]/tickets/page.tsx"
  "snms-frontend/snms-cmr/src/app/[locale]/devices/new/page.tsx"
  "snms-frontend/snms-cmr/src/app/[locale]/invoices/new/page.tsx"
)

for file in "${FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "❌ File not found: $file"
    exit 1
  fi
done

echo "✅ All files found"
echo ""

# Deploy locale prefix fixes
echo "Deploying locale prefix fixes..."
sshpass -p "$VM_PASS" scp "snms-frontend/snms-cmr/src/app/[locale]/devices/page.tsx" "${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/[locale]/devices/page.tsx"
echo "✅ devices/page.tsx deployed"

sshpass -p "$VM_PASS" scp "snms-frontend/snms-cmr/src/app/[locale]/subscriptions/page.tsx" "${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/[locale]/subscriptions/page.tsx"
echo "✅ subscriptions/page.tsx deployed"

sshpass -p "$VM_PASS" scp "snms-frontend/snms-cmr/src/app/[locale]/invoices/page.tsx" "${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/[locale]/invoices/page.tsx"
echo "✅ invoices/page.tsx deployed"

sshpass -p "$VM_PASS" scp "snms-frontend/snms-cmr/src/app/[locale]/tickets/page.tsx" "${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/[locale]/tickets/page.tsx"
echo "✅ tickets/page.tsx deployed"

echo ""
echo "Creating directories for new pages..."
sshpass -p "$VM_PASS" ssh "${VM_USER}@${VM_HOST}" "mkdir -p ${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/devices/new"
sshpass -p "$VM_PASS" ssh "${VM_USER}@${VM_HOST}" "mkdir -p ${VM_PATH}/snms-frontend/snms-cmr/src/app/\[locale\]/invoices/new"
echo "✅ Directories created"

echo ""
echo "Deploying new routing files..."
sshpass -p "$VM_PASS" scp "snms-frontend/snms-cmr/src/app/[locale]/devices/new/page.tsx" "${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/[locale]/devices/new/page.tsx"
echo "✅ devices/new/page.tsx deployed"

sshpass -p "$VM_PASS" scp "snms-frontend/snms-cmr/src/app/[locale]/invoices/new/page.tsx" "${VM_USER}@${VM_HOST}:${VM_PATH}/snms-frontend/snms-cmr/src/app/[locale]/invoices/new/page.tsx"
echo "✅ invoices/new/page.tsx deployed"

echo ""
echo "=========================================="
echo "✅ Deployment Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. SSH into VM: ssh ${VM_USER}@${VM_HOST}"
echo "2. Restart services (see NEXT_STEPS_DEPLOY.md)"
echo "3. Test frontend at http://${VM_HOST}:3000/pl"
echo ""
