#!/bin/bash

# One-command deployment script for strapi-crm on VM
# Usage: ./VM_ONE_COMMAND.sh

set -e

echo "🚀 One-Command Deployment for strapi-crm"
echo "========================================"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Run this script in the strapi-crm directory on VM"
    exit 1
fi

# Make deployment script executable and run it
if [ -f "VM_DEPLOY.sh" ]; then
    chmod +x VM_DEPLOY.sh
    ./VM_DEPLOY.sh
else
    echo "❌ VM_DEPLOY.sh not found"
    echo "Please sync files from local machine first"
    exit 1
fi

