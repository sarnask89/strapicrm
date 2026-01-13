#!/bin/bash

# Check Elasticsearch Plugin Status
# This script checks if Elasticsearch plugin is installed and configured

set -e

echo "🔍 Checking Elasticsearch Plugin Status..."
echo ""

# Load Node.js 20
source ~/.nvm/nvm.sh
nvm use 20

# Change to project directory
cd ~/strapi-crm

# Check if plugin is installed
echo "📦 Checking plugin installation..."
if npm list @geeky-biz/strapi-plugin-elasticsearch &>/dev/null; then
    echo "✅ Plugin installed:"
    npm list @geeky-biz/strapi-plugin-elasticsearch | grep "@geeky-biz/strapi-plugin-elasticsearch"
else
    echo "❌ Plugin NOT installed"
    echo "   Run: npm install @geeky-biz/strapi-plugin-elasticsearch"
fi

echo ""

# Check if plugin is configured
echo "⚙️ Checking plugin configuration..."
if grep -q "'elasticsearch':" config/plugins.ts 2>/dev/null; then
    echo "✅ Plugin configured in config/plugins.ts"
else
    echo "⚠️ Plugin NOT configured in config/plugins.ts"
    echo "   Add Elasticsearch configuration to config/plugins.ts"
fi

echo ""

# Check if Elasticsearch server is running (optional)
echo "🔌 Checking Elasticsearch server connection..."
ELASTIC_HOST=${ELASTIC_HOST:-http://localhost:9200}
if curl -s "$ELASTIC_HOST" > /dev/null 2>&1; then
    echo "✅ Elasticsearch server is accessible at $ELASTIC_HOST"
    curl -s "$ELASTIC_HOST" | head -5
else
    echo "⚠️ Elasticsearch server NOT accessible at $ELASTIC_HOST"
    echo "   Make sure Elasticsearch is running"
fi

echo ""
echo "✅ Status check complete!"








