#!/bin/bash

# Complete deployment script for strapi-crm on VM 10.0.222.219
# Usage: ./VM_DEPLOY.sh

set -e

VM_IP="10.0.222.219"
PROJECT_DIR="~/strapi-crm"
PROJECT_NAME="strapi-crm"

echo "🚀 Deploying strapi-crm on VM $VM_IP"
echo "====================================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Run this script in the strapi-crm directory on VM"
    exit 1
fi

# 1. Check and setup Node.js with nvm
echo "📦 Step 1: Checking Node.js with nvm..."
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    source "$HOME/.nvm/nvm.sh"
    echo "✅ nvm found"
    
    # Check if Node.js 20 is installed
    if nvm list | grep -q "v20"; then
        nvm use 20
        echo "✅ Using Node.js 20"
    else
        echo "⚠️  Installing Node.js 20.x..."
        nvm install 20
        nvm use 20
        nvm alias default 20
    fi
    NODE_VERSION=$(node --version)
    echo "✅ Node.js version: $NODE_VERSION"
elif ! command -v node &> /dev/null; then
    echo "⚠️  Node.js not found. Installing Node.js 20.x..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    NODE_VERSION=$(node --version)
    echo "✅ Node.js installed: $NODE_VERSION"
fi
echo ""

# 2. Install dependencies
echo "📥 Step 2: Installing dependencies..."
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    source "$HOME/.nvm/nvm.sh"
    nvm use 20
fi
npm install
echo "✅ Dependencies installed"
echo ""

# 3. Setup .env file
echo "⚙️  Step 3: Setting up .env..."
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ .env created from .env.example"
        echo "⚠️  IMPORTANT: Update .env with your configuration!"
    else
        echo "⚠️  .env.example not found. Creating basic .env..."
        cat > .env << EOF
HOST=0.0.0.0
PORT=1337
APP_KEYS=toBeModified1,toBeModified2,toBeModified3,toBeModified4
API_TOKEN_SALT=toBeModified
ADMIN_JWT_SECRET=toBeModified
TRANSFER_TOKEN_SALT=toBeModified
JWT_SECRET=toBeModified
DATABASE_CLIENT=sqlite
DATABASE_FILENAME=.tmp/data.db
NODE_ENV=production
EOF
        echo "✅ Basic .env created"
        echo "⚠️  IMPORTANT: Generate secrets and update .env!"
    fi
else
    echo "✅ .env already exists"
fi
echo ""

# 4. Generate secrets if needed
echo "🔐 Step 4: Checking secrets..."
if grep -q "toBeModified" .env 2>/dev/null; then
    echo "⚠️  Secrets need to be generated"
    echo "Run: node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\""
    echo "Generate 4 APP_KEYS and update .env manually"
else
    echo "✅ Secrets appear to be configured"
fi
echo ""

# 5. Build project
echo "🔨 Step 5: Building project..."
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    source "$HOME/.nvm/nvm.sh"
    nvm use 20
fi
npm run build
echo "✅ Project built"
echo ""

# 6. Install PM2 if not installed
echo "📦 Step 6: Checking PM2..."
if ! command -v pm2 &> /dev/null; then
    echo "⚠️  PM2 not found. Installing..."
    sudo npm install -g pm2
    pm2 install pm2-logrotate
    pm2 set pm2-logrotate:max_size 10M
    pm2 set pm2-logrotate:retain 7
    echo "✅ PM2 installed"
else
    echo "✅ PM2 already installed"
fi
echo ""

# 7. Start/restart with PM2
echo "🚀 Step 7: Starting with PM2..."
if pm2 list | grep -q "$PROJECT_NAME"; then
    echo "⚠️  Application already running. Restarting..."
    pm2 restart "$PROJECT_NAME"
else
    echo "⚠️  Starting new PM2 process..."
    NODE_ENV=production pm2 start npm --name "$PROJECT_NAME" -- start
fi
pm2 save
pm2 startup
echo "✅ Application running with PM2"
echo ""

# 8. Setup Nginx (optional)
echo "🌐 Step 8: Checking Nginx..."
if command -v nginx &> /dev/null; then
    if [ -f "VM_NGINX.conf" ]; then
        echo "⚠️  Configuring Nginx..."
        sudo cp VM_NGINX.conf /etc/nginx/sites-available/$PROJECT_NAME
        sudo ln -sf /etc/nginx/sites-available/$PROJECT_NAME /etc/nginx/sites-enabled/
        sudo nginx -t && sudo systemctl reload nginx
        echo "✅ Nginx configured"
    else
        echo "⚠️  VM_NGINX.conf not found. Skipping Nginx setup."
    fi
else
    echo "⚠️  Nginx not installed. Skipping reverse proxy setup."
fi
echo ""

# Summary
echo "✨ Deployment complete!"
echo ""
echo "📋 Access:"
echo "   Admin Panel: http://$VM_IP:1337/admin"
echo "   API: http://$VM_IP:1337/api"
echo ""
echo "🔧 Management:"
echo "   pm2 status              - Check status"
echo "   pm2 logs $PROJECT_NAME  - View logs"
echo "   pm2 restart $PROJECT_NAME - Restart"
echo "   pm2 stop $PROJECT_NAME   - Stop"
echo ""
echo "📝 Next steps:"
echo "   1. Access http://$VM_IP:1337/admin"
echo "   2. Create admin account (first time only)"
echo "   3. Configure roles and permissions"
echo ""

