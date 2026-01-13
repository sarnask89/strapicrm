#!/bin/bash

# Clear Strapi cache and build artifacts to free memory

cd ~/strapi-crm || exit 1

echo "Clearing Strapi cache and build artifacts..."
echo ""

# Remove cache
if [ -d ".cache" ]; then
    echo "Removing .cache directory..."
    rm -rf .cache
    echo "✅ Cache cleared"
fi

# Remove build directory
if [ -d "dist" ]; then
    echo "Removing dist directory..."
    rm -rf dist
    echo "✅ Build artifacts cleared"
fi

# Remove node_modules/.cache if exists
if [ -d "node_modules/.cache" ]; then
    echo "Removing node_modules/.cache..."
    rm -rf node_modules/.cache
    echo "✅ Node modules cache cleared"
fi

echo ""
echo "✅ All caches cleared!"
echo ""
echo "You can now try starting Strapi again:"
echo "  source ~/.nvm/nvm.sh && nvm use 20 && npm run develop"

