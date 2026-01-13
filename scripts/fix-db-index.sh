#!/bin/bash

# Script to fix duplicate index issue in SQLite database
# Usage: bash scripts/fix-db-index.sh

DB_PATH="$HOME/strapi-crm/.tmp/data.db"

echo "Fixing duplicate index issue in database..."
echo "Database: $DB_PATH"

if [ ! -f "$DB_PATH" ]; then
    echo "Error: Database file not found: $DB_PATH"
    exit 1
fi

# Backup database first
BACKUP_PATH="${DB_PATH}.backup.$(date +%Y%m%d_%H%M%S)"
echo "Creating backup: $BACKUP_PATH"
cp "$DB_PATH" "$BACKUP_PATH"

# Drop the duplicate index
echo "Dropping duplicate index 'unique_uid'..."
sqlite3 "$DB_PATH" "DROP INDEX IF EXISTS unique_uid;" 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Index dropped successfully"
else
    echo "⚠️  Warning: Could not drop index (may not exist)"
fi

# Check for any other problematic indexes
echo ""
echo "Checking for other potential issues..."
sqlite3 "$DB_PATH" "SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'unique_%';" 2>&1

echo ""
echo "✅ Database fix complete!"
echo "Backup saved at: $BACKUP_PATH"
