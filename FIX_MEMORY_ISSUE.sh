#!/bin/bash

# Fix Memory Issue Script for VM
# Run this on the VM to fix Node.js version and memory issues

echo "=== Fixing Memory Issues ==="
echo ""

# Switch to Node 20 using NVM
echo "1. Switching to Node.js 20..."
source ~/.nvm/nvm.sh
nvm use 20
node --version

# Create .nvmrc file for automatic version switching
echo "2. Creating .nvmrc file..."
cd ~/strapi-crm
echo "20" > .nvmrc
echo "✅ .nvmrc created"

# Verify package.json has memory limits
echo "3. Verifying package.json..."
if grep -q "max-old-space-size" package.json; then
    echo "✅ package.json has memory limits configured"
else
    echo "❌ package.json missing memory limits - update needed"
fi

echo ""
echo "=== Fix Complete ==="
echo ""
echo "Now you can run:"
echo "  npm run build"
echo "  npm run develop"
echo ""
echo "If you get 'command not found: nvm', run:"
echo "  source ~/.nvm/nvm.sh"
echo "  nvm use 20"













