#!/bin/bash

# Deploy Strapi Export to AWS Server with Docker
# Server: 157.180.34.97
# User: ubuntu
# Password: Loveganja151!

set -e

REMOTE_HOST="157.180.34.97"
REMOTE_USER="ubuntu"
REMOTE_PASS="Loveganja151!"
EXPORT_DIR="strapi-export"
TEMP_DIR="/tmp/strapi-deploy-$$"
TAR_FILE="strapi-export-$(date +%Y%m%d-%H%M%S).tar.gz"

echo "🚀 Deploying Strapi Export to AWS Server"
echo "=========================================="
echo "Server: $REMOTE_HOST"
echo "Export Directory: $EXPORT_DIR"
echo ""

# Check if export directory exists
if [ ! -d "$EXPORT_DIR" ]; then
    echo "❌ Export directory '$EXPORT_DIR' not found!"
    echo "   Please create an export first using:"
    echo "   npx strapi transfer --to $EXPORT_DIR"
    exit 1
fi

# Check if required files exist
if [ ! -f "$EXPORT_DIR/metadata.json" ]; then
    echo "❌ metadata.json not found in $EXPORT_DIR"
    exit 1
fi

echo "✅ Export directory found"
echo ""

# Create temporary directory
mkdir -p "$TEMP_DIR"
cp -r "$EXPORT_DIR" "$TEMP_DIR/"

# Create tar archive
echo "📦 Creating archive..."
cd "$TEMP_DIR"
tar -czf "$TAR_FILE" "$EXPORT_DIR"
cd - > /dev/null

echo "✅ Archive created: $TAR_FILE"
echo ""

# Test SSH connection
echo "🔐 Testing SSH connection..."
if ! sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 "$REMOTE_USER@$REMOTE_HOST" "echo 'Connection OK'" 2>/dev/null; then
    echo "❌ Cannot connect to $REMOTE_HOST"
    echo "   Please check:"
    echo "   - Server is accessible"
    echo "   - SSH port 22 is open"
    echo "   - Credentials are correct"
    exit 1
fi

echo "✅ SSH connection OK"
echo ""

# Check Docker on remote server
echo "🐳 Checking Docker on remote server..."
DOCKER_INFO=$(sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "docker ps 2>&1 || echo 'DOCKER_ERROR'")

if echo "$DOCKER_INFO" | grep -q "DOCKER_ERROR\|permission denied"; then
    echo "⚠️  Docker requires sudo or user is not in docker group"
    echo "   Trying with sudo (passwordless)..."
    # Try passwordless sudo first
    if sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "sudo -n docker ps >/dev/null 2>&1"; then
        DOCKER_CMD="sudo docker"
        echo "✅ Using passwordless sudo"
    else
        echo "⚠️  Passwordless sudo not available"
        echo "   You may need to run commands manually or configure sudo NOPASSWD"
        DOCKER_CMD="sudo docker"
    fi
else
    DOCKER_CMD="docker"
    echo "✅ Docker accessible without sudo"
fi

# Find Strapi container
echo "🔍 Finding Strapi container..."
STRAPI_CONTAINER=$(sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "$DOCKER_CMD ps -a --format '{{.Names}}' | grep -i strapi | head -1" || echo "")

if [ -z "$STRAPI_CONTAINER" ]; then
    echo "⚠️  No Strapi container found"
    echo "   Available containers:"
    sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "$DOCKER_CMD ps -a --format '{{.Names}}'"
    echo ""
    read -p "Enter container name manually (or press Enter to skip): " STRAPI_CONTAINER
    if [ -z "$STRAPI_CONTAINER" ]; then
        echo "❌ No container specified. Exiting."
        exit 1
    fi
fi

echo "✅ Found container: $STRAPI_CONTAINER"
echo ""

# Copy archive to remote server
echo "📤 Copying archive to remote server..."
REMOTE_TEMP="/tmp/strapi-export-$$"
sshpass -p "$REMOTE_PASS" scp -o StrictHostKeyChecking=no "$TEMP_DIR/$TAR_FILE" "$REMOTE_USER@$REMOTE_HOST:$REMOTE_TEMP.tar.gz"

echo "✅ Archive copied"
echo ""

# Extract archive on remote server
echo "📂 Extracting archive on remote server..."
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "
    mkdir -p $REMOTE_TEMP && \
    cd $REMOTE_TEMP && \
    tar -xzf $REMOTE_TEMP.tar.gz && \
    echo '✅ Extracted'
"

echo ""

# Copy export to container
echo "📥 Copying export to container..."
CONTAINER_EXPORT_PATH="/tmp/strapi-export"
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "
    $DOCKER_CMD cp $REMOTE_TEMP/$EXPORT_DIR $STRAPI_CONTAINER:$CONTAINER_EXPORT_PATH && \
    echo '✅ Copied to container'
"

echo ""

# Check if Strapi is running
echo "🔍 Checking Strapi status..."
STRAPI_RUNNING=$(sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "$DOCKER_CMD exec $STRAPI_CONTAINER pgrep -f 'strapi' || echo 'NOT_RUNNING'")

if [ "$STRAPI_RUNNING" != "NOT_RUNNING" ]; then
    echo "⚠️  Strapi is running. It needs to be stopped for import."
    echo ""
    read -p "Stop Strapi container now? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🛑 Stopping container..."
        sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "$DOCKER_CMD stop $STRAPI_CONTAINER"
        echo "✅ Container stopped"
    else
        echo "❌ Import requires Strapi to be stopped"
        echo "   Please stop the container manually and run import:"
        echo "   $DOCKER_CMD exec $STRAPI_CONTAINER npx strapi transfer --from $CONTAINER_EXPORT_PATH"
        exit 1
    fi
fi

# Import into container
echo "📥 Importing data into Strapi..."
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "
    $DOCKER_CMD exec $STRAPI_CONTAINER sh -c '
        cd /app && \
        npx strapi transfer --from $CONTAINER_EXPORT_PATH
    '
"

if [ $? -eq 0 ]; then
    echo "✅ Import completed successfully!"
else
    echo "⚠️  Import may have failed. Check the output above."
fi

echo ""

# Ask to start container
read -p "Start Strapi container now? (Y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
    echo "🚀 Starting container..."
    sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "$DOCKER_CMD start $STRAPI_CONTAINER"
    echo "✅ Container started"
    echo ""
    echo "⏳ Waiting for Strapi to be ready (30 seconds)..."
    sleep 30
    
    # Check health
    CONTAINER_IP=$(sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "$DOCKER_CMD inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' $STRAPI_CONTAINER" || echo "")
    
    if [ -n "$CONTAINER_IP" ]; then
        echo "🔍 Checking health endpoint..."
        HEALTH=$(sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "$DOCKER_CMD exec $STRAPI_CONTAINER curl -s -o /dev/null -w '%{http_code}' http://localhost:1337/_health || echo '000'")
        if [ "$HEALTH" = "200" ] || [ "$HEALTH" = "204" ]; then
            echo "✅ Strapi is healthy (HTTP $HEALTH)"
        else
            echo "⚠️  Health check returned: $HEALTH"
        fi
    fi
fi

# Cleanup
echo ""
echo "🧹 Cleaning up..."
rm -rf "$TEMP_DIR"
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "rm -rf $REMOTE_TEMP $REMOTE_TEMP.tar.gz"
echo "✅ Cleanup completed"

echo ""
echo "✅ Deployment completed!"
echo ""
echo "📋 Summary:"
echo "   - Export: $EXPORT_DIR"
echo "   - Container: $STRAPI_CONTAINER"
echo "   - Remote path: $CONTAINER_EXPORT_PATH"
echo ""
echo "🔗 Next steps:"
echo "   1. Access Strapi admin: http://$REMOTE_HOST:1337/admin"
echo "   2. Verify content types in Content-Type Builder"
echo "   3. Check API endpoints: http://$REMOTE_HOST:1337/api"

