#!/bin/bash

# Deploy Elasticsearch Plugin Configuration and Install Plugin
# This script deploys the configuration and installs the plugin on the VM

set -e

echo "🚀 Deploying Elasticsearch Plugin Configuration..."
echo ""

VM_HOST="sarnask8@10.0.222.219"
VM_PATH="~/strapi-crm"
LOCAL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "📦 Deploying configuration files..."
echo "  From: $LOCAL_DIR"
echo "  To: $VM_HOST:$VM_PATH"
echo ""

# Copy config/plugins.ts
echo "📝 Copying config/plugins.ts..."
scp "$LOCAL_DIR/config/plugins.ts" "$VM_HOST:$VM_PATH/config/plugins.ts"

# Copy installation scripts
echo "📝 Copying installation scripts..."
scp "$LOCAL_DIR/scripts/install-elasticsearch-plugin.sh" "$VM_HOST:$VM_PATH/scripts/install-elasticsearch-plugin.sh"
scp "$LOCAL_DIR/scripts/check-elasticsearch-status.sh" "$VM_HOST:$VM_PATH/scripts/check-elasticsearch-status.sh"

echo ""
echo "✅ Files deployed successfully!"
echo ""

# Install plugin on VM
echo "📦 Installing plugin on VM..."
ssh "$VM_HOST" "cd $VM_PATH && bash scripts/install-elasticsearch-plugin.sh"

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📝 Next steps on VM:"
echo "  1. Rebuild admin panel: cd ~/strapi-crm && npm run build --clean"
echo "  2. Restart Strapi"
echo "  3. Configure collections in Admin UI: Settings → Elasticsearch"
echo ""








