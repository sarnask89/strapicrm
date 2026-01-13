#!/bin/bash

# Final Import Solution for Strapi on AWS Server
# This script imports the export using Strapi CLI

REMOTE_HOST="157.180.34.97"
REMOTE_USER="ubuntu"
REMOTE_PASS="Loveganja151!"
CONTAINER="strapi-ww04444k4ksog4w08woo0goc"
EXPORT_FILE="/tmp/strapi-export.tar.gz"

echo "📥 Importing Strapi Export"
echo "============================"
echo ""

# Stop container
echo "🛑 Stopping container..."
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "echo '$REMOTE_PASS' | sudo -S docker stop $CONTAINER"
sleep 2

# Create backup directory manually
echo "📁 Creating backup directory..."
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "echo '$REMOTE_PASS' | sudo -S docker run --rm --volumes-from $CONTAINER -v /tmp:/tmp elestio/strapi-development:latest sh -c 'mkdir -p /opt/app/public/.strapi-backup && chmod 777 /opt/app/public/.strapi-backup'"

# Start container
echo "🚀 Starting container..."
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "echo '$REMOTE_PASS' | sudo -S docker start $CONTAINER"
sleep 10

# Import
echo "📥 Importing data..."
sshpass -p "$REMOTE_PASS" ssh -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" "echo '$REMOTE_PASS' | sudo -S docker exec $CONTAINER sh -c 'cd /opt/app && npx strapi import --file $EXPORT_FILE --force'"

echo ""
echo "✅ Import completed!"
echo ""
echo "🔍 Verify import:"
echo "   1. Check admin panel: http://strapi-ww04444k4ksog4w08woo0goc.157.180.34.97.sslip.io/admin"
echo "   2. Check Content-Type Builder"
echo "   3. Check API endpoints"

