#!/bin/bash

# Install Elasticsearch Plugin for Strapi
# This script installs @geeky-biz/strapi-plugin-elasticsearch on the VM

set -e

echo "🚀 Installing Elasticsearch Plugin for Strapi..."
echo ""

# Load Node.js 20
source ~/.nvm/nvm.sh
nvm use 20

# Change to project directory
cd ~/strapi-crm

# Check if plugin is already installed
if npm list @geeky-biz/strapi-plugin-elasticsearch &>/dev/null; then
    echo "✅ Plugin already installed"
    npm list @geeky-biz/strapi-plugin-elasticsearch
else
    echo "📦 Installing @geeky-biz/strapi-plugin-elasticsearch..."
    npm install @geeky-biz/strapi-plugin-elasticsearch
    
    if [ $? -eq 0 ]; then
        echo "✅ Plugin installed successfully!"
        npm list @geeky-biz/strapi-plugin-elasticsearch
    else
        echo "❌ Plugin installation failed!"
        exit 1
    fi
fi

echo ""
echo "📝 Next steps:"
echo "  1. Rebuild admin panel: npm run build --clean"
echo "  2. Restart Strapi: npm run develop"
echo "  3. Configure collections in Admin UI: Settings → Elasticsearch → Configure Collections"
echo "  4. Trigger initial indexing: Settings → Elasticsearch → Trigger Indexing"
echo ""








