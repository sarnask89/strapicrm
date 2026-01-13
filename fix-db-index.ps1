# PowerShell script to fix SQLite duplicate index issue on VM
# Usage: .\fix-db-index.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$VMUser = "sarnask8",
    
    [Parameter(Mandatory=$false)]
    [string]$VMIP = "10.0.222.219",
    
    [Parameter(Mandatory=$false)]
    [string]$VMPath = "~/strapi-crm"
)

Write-Host "Fixing SQLite duplicate index issue on VM..." -ForegroundColor Cyan
Write-Host ""

# Stop Strapi first
Write-Host "1. Stopping Strapi..." -ForegroundColor Blue
ssh "$VMUser@$VMIP" "cd $VMPath && pkill -f 'strapi develop' 2>/dev/null; sleep 2"
Write-Host "   Strapi stopped" -ForegroundColor Green

Write-Host ""
Write-Host "2. Fixing database index..." -ForegroundColor Blue

# Fix the database
$fixScript = @"
cd $VMPath || exit 1
DB_PATH=".tmp/data.db"

if [ ! -f "\$DB_PATH" ]; then
    echo "Database not found at \$DB_PATH"
    exit 1
fi

echo "Dropping duplicate index..."
sqlite3 "\$DB_PATH" "DROP INDEX IF EXISTS unique_uid;" 2>&1
echo "Index fix complete!"
"@

$output = $fixScript | ssh "$VMUser@$VMIP" "bash -s" 2>&1
Write-Host $output

Write-Host ""
Write-Host "3. Database fix complete!" -ForegroundColor Green
Write-Host "   You can now restart Strapi" -ForegroundColor Yellow

