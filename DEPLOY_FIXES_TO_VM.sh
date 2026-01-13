#!/bin/bash

# Script to deploy API and Roles fixes to VM
# Usage: ./DEPLOY_FIXES_TO_VM.sh

VM_USER="sarnask8"
VM_HOST="10.0.222.219"
VM_PATH="~/strapi-crm"

echo "Deploying API and Roles fixes to VM..."
echo "========================================"

# Deploy policies
echo "1. Deploying policies..."
scp -r src/policies ${VM_USER}@${VM_HOST}:${VM_PATH}/src/

# Deploy route files
echo "2. Deploying route files..."
scp src/api/mikrotik-device/routes/custom-mikrotik-device.js ${VM_USER}@${VM_HOST}:${VM_PATH}/src/api/mikrotik-device/routes/
scp src/api/device/routes/custom-device.js ${VM_USER}@${VM_HOST}:${VM_PATH}/src/api/device/routes/
scp src/api/invoice/routes/custom-invoice.js ${VM_USER}@${VM_HOST}:${VM_PATH}/src/api/invoice/routes/
scp src/api/subscription/routes/custom-subscription.js ${VM_USER}@${VM_HOST}:${VM_PATH}/src/api/subscription/routes/
scp src/api/remote-command/routes/custom-remote-command.js ${VM_USER}@${VM_HOST}:${VM_PATH}/src/api/remote-command/routes/

echo "3. Files deployed successfully!"
echo ""
echo "Next steps on VM:"
echo "  ssh ${VM_USER}@${VM_HOST}"
echo "  cd ${VM_PATH}"
echo "  npm run build"
echo "  # Restart Strapi (adjust based on your setup)"
echo "  pm2 restart strapi || npm run develop"

