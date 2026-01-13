#!/bin/bash
# Deploy PITMAP scripts to VM

PASSWORD="1234qwer"
HOST="10.0.222.219"
USER="sarnask8"
REMOTE_DIR="~/strapi-crm/scripts"

echo "📦 Deploying PITMAP scripts to VM..."

# Check if sshpass is available
if ! command -v sshpass &> /dev/null; then
    echo "⚠️  sshpass not found. Installing..."
    sudo apt-get update && sudo apt-get install -y sshpass
fi

# Deploy filter script
echo "📤 Deploying filter-pitmap-sandomierz.js..."
sshpass -p "$PASSWORD" scp -o StrictHostKeyChecking=no \
    scripts/filter-pitmap-sandomierz.js \
    $USER@$HOST:$REMOTE_DIR/

# Deploy update script
echo "📤 Deploying update-customers-gps-sandomierz.js..."
sshpass -p "$PASSWORD" scp -o StrictHostKeyChecking=no \
    scripts/update-customers-gps-sandomierz.js \
    $USER@$HOST:$REMOTE_DIR/

echo "✅ Deployment complete!"







