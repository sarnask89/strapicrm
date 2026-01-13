#!/bin/bash

# Script to restart Strapi on VM
# Usage: ./restart-strapi.sh

STRAPI_DIR="/home/sarnask8/strapi-crm"
STRAPI_PID_FILE="$STRAPI_DIR/strapi.pid"

echo "🔄 Restarting Strapi..."

# Load nvm if available
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

# Use Node.js 20 if nvm is available
if command -v nvm &> /dev/null || [ -s "$NVM_DIR/nvm.sh" ]; then
    echo "📦 Switching to Node.js 20..."
    nvm use 20 2>/dev/null || nvm install 20 && nvm use 20
    echo "✅ Using Node.js: $(node --version)"
fi

# Navigate to Strapi directory
cd "$STRAPI_DIR" || {
    echo "❌ Error: Cannot access Strapi directory: $STRAPI_DIR"
    exit 1
}

# Don't remove cloud-cli - it's needed, just ensure Node.js 20 is used

# Skip PM2 - use direct npm run develop

# Check if Strapi process is running
if [ -f "$STRAPI_PID_FILE" ]; then
    OLD_PID=$(cat "$STRAPI_PID_FILE")
    if ps -p "$OLD_PID" > /dev/null 2>&1; then
        echo "🛑 Stopping existing Strapi process (PID: $OLD_PID)..."
        kill "$OLD_PID" 2>/dev/null || kill -9 "$OLD_PID" 2>/dev/null
        sleep 2
    fi
    rm -f "$STRAPI_PID_FILE"
fi

# Try to find and kill any running Strapi processes
STRAPI_PIDS=$(ps aux | grep -E "node.*strapi|npm.*develop" | grep -v grep | awk '{print $2}')
if [ -n "$STRAPI_PIDS" ]; then
    echo "🛑 Stopping existing Strapi processes..."
    echo "$STRAPI_PIDS" | xargs kill 2>/dev/null || true
    sleep 2
    # Force kill if still running
    STRAPI_PIDS=$(ps aux | grep -E "node.*strapi|npm.*develop" | grep -v grep | awk '{print $2}')
    if [ -n "$STRAPI_PIDS" ]; then
        echo "$STRAPI_PIDS" | xargs kill -9 2>/dev/null || true
        sleep 1
    fi
fi

# Start Strapi in background
echo "🚀 Starting Strapi with Node.js $(node --version)..."
nohup npm run develop > strapi.log 2>&1 &
NEW_PID=$!

# Save PID
echo "$NEW_PID" > "$STRAPI_PID_FILE"

# Wait a moment and check if process is still running
sleep 5
if ps -p "$NEW_PID" > /dev/null 2>&1; then
    echo "✅ Strapi started successfully (PID: $NEW_PID)"
    echo "📋 Logs are being written to: $STRAPI_DIR/strapi.log"
    echo "📊 To view logs: tail -f $STRAPI_DIR/strapi.log"
    echo "🌐 Strapi should be available at: http://10.0.222.219:1337"
else
    echo "❌ Error: Strapi failed to start. Check logs:"
    tail -30 "$STRAPI_DIR/strapi.log"
    exit 1
fi
