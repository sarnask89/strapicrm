#!/bin/bash

# Script to start Strapi in develop mode on VM
# Usage: ./START_DEVELOP.sh

cd ~/strapi-crm

# Source nvm and use Node.js 20
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    source "$HOME/.nvm/nvm.sh"
    nvm use 20
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start in develop mode
echo "Starting Strapi in develop mode..."
npm run develop

