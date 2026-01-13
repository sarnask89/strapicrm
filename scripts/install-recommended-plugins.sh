#!/bin/bash

# Install Recommended Strapi Plugins for CRM Project
# Run from project root: bash scripts/install-recommended-plugins.sh

set -e

echo "🚀 Installing Recommended Strapi Plugins..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run from project root."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "⚠️  Warning: Node.js 20+ recommended. Current: $(node -v)"
fi

echo "📦 Installing Official Strapi Plugins..."
echo ""

# 1. Documentation Plugin (High Priority)
echo "1️⃣  Installing @strapi/plugin-documentation..."
npm install @strapi/plugin-documentation@latest || {
    echo "⚠️  Failed to install documentation plugin"
}

# 2. Sentry Plugin (High Priority)
echo ""
echo "2️⃣  Installing @strapi/plugin-sentry..."
npm install @strapi/plugin-sentry@latest || {
    echo "⚠️  Failed to install sentry plugin"
}

# 3. GraphQL Plugin (Optional)
read -p "Install GraphQL plugin? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "3️⃣  Installing @strapi/plugin-graphql..."
    npm install @strapi/plugin-graphql@latest || {
        echo "⚠️  Failed to install graphql plugin"
    }
fi

echo ""
echo "📦 Installing Community Plugins..."
echo ""

# 4. Import/Export Plugin
echo "4️⃣  Installing strapi-plugin-import-export-entries..."
npm install strapi-plugin-import-export-entries@latest || {
    echo "⚠️  Failed to install import-export plugin (may not support Strapi 5.x)"
}

echo ""
echo "✅ Installation Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Configure plugins in config/plugins.ts"
echo "2. Restart Strapi: npm run develop"
echo "3. Access plugins in Admin Panel"
echo ""
echo "📚 See STRAPI_PLUGINS_RESEARCH.md for configuration examples"








