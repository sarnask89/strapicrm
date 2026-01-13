#!/bin/bash

# Deploy Elasticsearch Plugin Configuration to VM
# Uses sshpass for password authentication

set -e

VM_USER="sarnask8"
VM_IP="10.0.222.219"
VM_PASS="1234qwer"
VM_DIR="~/strapi-crm"
LOCAL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "🚀 Deploying Elasticsearch Plugin Configuration to VM"
echo "============================================================"
echo "VM: ${VM_USER}@${VM_IP}"
echo "Remote Path: ${VM_DIR}"
echo "Local Path: ${LOCAL_DIR}"
echo "============================================================"
echo ""

# Function to execute SSH command
ssh_exec() {
    sshpass -p "$VM_PASS" ssh -o StrictHostKeyChecking=no "$VM_USER@$VM_IP" "$1"
}

# Function to copy file via SCP
scp_file() {
    local src="$1"
    local dst="$2"
    sshpass -p "$VM_PASS" scp -o StrictHostKeyChecking=no "$src" "$VM_USER@$VM_IP:$dst"
}

# Step 1: Copy config/plugins.ts
echo "📝 Step 1: Copying config/plugins.ts..."
scp_file "$LOCAL_DIR/config/plugins.ts" "$VM_DIR/config/plugins.ts"
if [ $? -eq 0 ]; then
    echo "  ✅ config/plugins.ts deployed"
else
    echo "  ❌ Failed to deploy config/plugins.ts"
    exit 1
fi
echo ""

# Step 2: Copy installation scripts
echo "📝 Step 2: Copying installation scripts..."
ssh_exec "mkdir -p $VM_DIR/scripts"

scp_file "$LOCAL_DIR/scripts/install-elasticsearch-plugin.sh" "$VM_DIR/scripts/install-elasticsearch-plugin.sh"
if [ $? -eq 0 ]; then
    echo "  ✅ install-elasticsearch-plugin.sh deployed"
else
    echo "  ❌ Failed to deploy install-elasticsearch-plugin.sh"
    exit 1
fi

scp_file "$LOCAL_DIR/scripts/check-elasticsearch-status.sh" "$VM_DIR/scripts/check-elasticsearch-status.sh"
if [ $? -eq 0 ]; then
    echo "  ✅ check-elasticsearch-status.sh deployed"
else
    echo "  ❌ Failed to deploy check-elasticsearch-status.sh"
    exit 1
fi

ssh_exec "chmod +x $VM_DIR/scripts/install-elasticsearch-plugin.sh $VM_DIR/scripts/check-elasticsearch-status.sh"
echo "  ✅ Scripts made executable"
echo ""

# Step 3: Install plugin on VM
echo "📦 Step 3: Installing Elasticsearch plugin on VM..."
ssh_exec "cd $VM_DIR && source ~/.nvm/nvm.sh && nvm use 20 && bash scripts/install-elasticsearch-plugin.sh"
if [ $? -eq 0 ]; then
    echo "  ✅ Plugin installation completed"
else
    echo "  ❌ Plugin installation failed"
    exit 1
fi
echo ""

# Step 4: Check status
echo "🔍 Step 4: Checking installation status..."
ssh_exec "cd $VM_DIR && bash scripts/check-elasticsearch-status.sh"
echo ""

echo "============================================================"
echo "✅ Deployment Complete!"
echo "============================================================"
echo ""
echo "📝 Next Steps:"
echo "  1. Rebuild admin panel:"
echo "     ssh ${VM_USER}@${VM_IP} 'cd ${VM_DIR} && source ~/.nvm/nvm.sh && nvm use 20 && npm run build --clean'"
echo ""
echo "  2. Restart Strapi:"
echo "     ssh ${VM_USER}@${VM_IP} 'cd ${VM_DIR} && pkill -f \"strapi develop\" || true && sleep 2 && lsof -ti:1337 | xargs kill -9 2>/dev/null || true && source ~/.nvm/nvm.sh && nvm use 20 && nohup npm run develop > /tmp/strapi-crm.log 2>&1 &'"
echo ""
echo "  3. Verify in Admin UI:"
echo "     - Go to: http://${VM_IP}:1337/admin"
echo "     - Navigate to: Settings → Elasticsearch"
echo "     - Check connection status"
echo ""








