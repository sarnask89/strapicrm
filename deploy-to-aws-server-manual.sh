#!/bin/bash

# Manual Deployment Script - Step by Step Instructions
# For cases where automated script doesn't work

REMOTE_HOST="157.180.34.97"
REMOTE_USER="ubuntu"
REMOTE_PASS="Loveganja151!"
EXPORT_DIR="strapi-export"
TEMP_DIR="/tmp/strapi-deploy-$$"
TAR_FILE="strapi-export-$(date +%Y%m%d-%H%M%S).tar.gz"

echo "📋 Manual Deployment Guide"
echo "=========================="
echo ""

# Create archive
echo "Step 1: Creating archive..."
mkdir -p "$TEMP_DIR"
cp -r "$EXPORT_DIR" "$TEMP_DIR/"
cd "$TEMP_DIR"
tar -czf "$TAR_FILE" "$EXPORT_DIR"
cd - > /dev/null
echo "✅ Archive created: $TEMP_DIR/$TAR_FILE"
echo ""

# Copy to server
echo "Step 2: Copying to server..."
REMOTE_TEMP="/tmp/strapi-export-$$"
sshpass -p "$REMOTE_PASS" scp -o StrictHostKeyChecking=no "$TEMP_DIR/$TAR_FILE" "$REMOTE_USER@$REMOTE_HOST:$REMOTE_TEMP.tar.gz"
echo "✅ Copied to: $REMOTE_TEMP.tar.gz"
echo ""

# Extract on server
echo "Step 3: Extracting on server..."
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "
    mkdir -p $REMOTE_TEMP && \
    cd $REMOTE_TEMP && \
    tar -xzf $REMOTE_TEMP.tar.gz && \
    ls -la $REMOTE_TEMP/$EXPORT_DIR
"
echo "✅ Extracted"
echo ""

# Instructions
echo "📝 Next Steps (Run manually on server):"
echo ""
echo "1. Find Strapi container:"
echo "   sshpass -p '$REMOTE_PASS' ssh -o StrictHostKeyChecking=no $REMOTE_USER@$REMOTE_HOST 'sudo docker ps -a'"
echo ""
echo "2. Stop Strapi container (replace CONTAINER_NAME):"
echo "   sshpass -p '$REMOTE_PASS' ssh -o StrictHostKeyChecking=no $REMOTE_USER@$REMOTE_HOST 'sudo docker stop CONTAINER_NAME'"
echo ""
echo "3. Copy export to container (replace CONTAINER_NAME):"
echo "   sshpass -p '$REMOTE_PASS' ssh -o StrictHostKeyChecking=no $REMOTE_USER@$REMOTE_HOST 'sudo docker cp $REMOTE_TEMP/$EXPORT_DIR CONTAINER_NAME:/tmp/strapi-export'"
echo ""
echo "4. Import into Strapi (replace CONTAINER_NAME):"
echo "   sshpass -p '$REMOTE_PASS' ssh -o StrictHostKeyChecking=no $REMOTE_USER@$REMOTE_HOST 'sudo docker exec CONTAINER_NAME sh -c \"cd /app && npx strapi transfer --from /tmp/strapi-export\"'"
echo ""
echo "5. Start container (replace CONTAINER_NAME):"
echo "   sshpass -p '$REMOTE_PASS' ssh -o StrictHostKeyChecking=no $REMOTE_USER@$REMOTE_HOST 'sudo docker start CONTAINER_NAME'"
echo ""
echo "6. Check health:"
echo "   sshpass -p '$REMOTE_PASS' ssh -o StrictHostKeyChecking=no $REMOTE_USER@$REMOTE_HOST 'sudo docker exec CONTAINER_NAME curl -s http://localhost:1337/_health'"
echo ""
echo "📦 Export location on server: $REMOTE_TEMP/$EXPORT_DIR"
echo ""

