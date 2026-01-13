# Fix database index issue directly on VM
param(
    [string]$VMUser = "sarnask8",
    [string]$VMIP = "10.0.222.219"
)

Write-Host "Creating and running database fix script on VM..." -ForegroundColor Cyan

# Create a bash script on the VM and execute it
$scriptContent = @'
#!/bin/bash
cd ~/strapi-crm || exit 1
pkill -f "strapi develop" 2>/dev/null
sleep 2
DB_PATH=".tmp/data.db"
if [ -f "$DB_PATH" ]; then
    echo "Fixing database index..."
    sqlite3 "$DB_PATH" "DROP INDEX IF EXISTS unique_uid;" 2>&1
    echo "Done!"
else
    echo "Database not found"
fi
'@

# Write script to VM and execute
$scriptContent | ssh "$VMUser@$VMIP" "cat > /tmp/fix-db.sh && chmod +x /tmp/fix-db.sh && bash /tmp/fix-db.sh"

Write-Host "Database fix script executed!" -ForegroundColor Green

