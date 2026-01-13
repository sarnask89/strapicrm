#!/bin/bash

# Start Frontend Development Server in Background on VM
# This script starts the Vite dev server in the background

set -e

echo "🚀 Starting Frontend Development Server (Background)"
echo "===================================================="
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

# Check if frontend is already running
echo "3️⃣  Checking if frontend is already running..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo -e "${YELLOW}⚠️  Frontend is already running on port 3000${NC}"
    PID=$(lsof -ti:3000)
    echo "   Process ID: $PID"
    echo "   To stop: kill $PID"
    exit 0
fi
echo -e "${GREEN}✅ Port 3000 is available${NC}"
echo ""

# Set environment variables
export VITE_API_URL=http://10.0.222.219:1337/api
export VITE_API_PROXY_TARGET=http://10.0.222.219:1337

# Start Vite dev server in background
echo "4️⃣  Starting Vite development server in background..."
echo ""

# Start server with nohup to run in background
nohup npm run dev -- --host 0.0.0.0 --port 3000 > frontend.log 2>&1 &
FRONTEND_PID=$!

# Wait a moment for server to start
sleep 5

# Check if server started successfully
if ps -p $FRONTEND_PID > /dev/null; then
    echo -e "${GREEN}✅ Frontend server started successfully!${NC}"
    echo "   Process ID: $FRONTEND_PID"
    echo "   Server URL: http://10.0.222.219:3000"
    echo "   Log file: frontend.log"
    echo ""
    echo "   To stop: kill $FRONTEND_PID"
    echo "   To view logs: tail -f frontend.log"
    echo ""
    
    # Test if server is responding
    echo "5️⃣  Testing server..."
    sleep 2
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
        echo -e "${GREEN}✅ Server is responding (200 OK)${NC}"
    else
        echo -e "${YELLOW}⚠️  Server may still be starting...${NC}"
        echo "   Check logs: tail -f frontend.log"
    fi
else
    echo -e "${RED}❌ Failed to start frontend server${NC}"
    echo "   Check logs: cat frontend.log"
    exit 1
fi

echo ""
echo -e "${GREEN}🎉 Frontend server is running!${NC}"

