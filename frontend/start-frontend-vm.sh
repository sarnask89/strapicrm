#!/bin/bash

# Start Frontend Development Server on VM
# This script starts the Vite dev server with proper configuration

set -e

echo "🚀 Starting Frontend Development Server"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js 20 is available
echo "1️⃣  Checking Node.js version..."
source ~/.nvm/nvm.sh && nvm use 20
NODE_VERSION=$(node --version)
echo -e "${GREEN}✅ Using Node.js ${NODE_VERSION}${NC}"
echo ""

# Navigate to frontend directory
cd ~/strapi-crm/frontend

# Check if dependencies are installed
echo "2️⃣  Checking dependencies..."
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠️  Dependencies not installed. Installing...${NC}"
    npm install
else
    echo -e "${GREEN}✅ Dependencies installed${NC}"
fi
echo ""

# Check if port 3000 is already in use
echo "3️⃣  Checking port 3000..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "${YELLOW}⚠️  Port 3000 is already in use${NC}"
    echo "   Stopping existing process..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
    sleep 2
fi
echo -e "${GREEN}✅ Port 3000 is available${NC}"
echo ""

# Set environment variables
export VITE_API_URL=http://10.0.222.219:1337/api
export VITE_API_PROXY_TARGET=http://10.0.222.219:1337

# Start Vite dev server
echo "4️⃣  Starting Vite development server..."
echo -e "${GREEN}   Server will be available at: http://0.0.0.0:3000${NC}"
echo -e "${GREEN}   API Proxy: /api -> http://10.0.222.219:1337${NC}"
echo ""
echo "   Press Ctrl+C to stop the server"
echo ""

# Start server with host 0.0.0.0 to allow external access
npm run dev -- --host 0.0.0.0 --port 3000

