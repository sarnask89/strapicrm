# PowerShell Script to Restart Strapi on VM
# Usage: .\restart-strapi.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$VMUser = "sarnask8",
    
    [Parameter(Mandatory=$false)]
    [string]$VMIP = "10.0.222.219",
    
    [Parameter(Mandatory=$false)]
    [string]$VMPath = "~/strapi-crm"
)

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "🔄 Restarting Strapi on VM" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""
Write-Host "VM: $VMUser@$VMIP" -ForegroundColor White
Write-Host "Path: $VMPath" -ForegroundColor White
Write-Host ""

# Check if SSH is available
try {
    $null = ssh -V 2>&1
    Write-Host "✅ SSH available" -ForegroundColor Green
} catch {
    Write-Host "❌ SSH not found. Please install OpenSSH Client." -ForegroundColor Red
    Write-Host "Run: Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "1. Running restart script on VM..." -ForegroundColor Blue

# Run the existing restart script on the VM
try {
    $restartOutput = ssh "$VMUser@$VMIP" "cd $VMPath && chmod +x restart-strapi.sh && bash restart-strapi.sh" 2>&1
    Write-Host $restartOutput
    
    if ($restartOutput -match "started successfully" -or $restartOutput -match "SUCCESS") {
        Write-Host ""
        Write-Host "✅ Strapi restart initiated!" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "⚠️  Check output above for details" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Warning: Could not run restart script: $_" -ForegroundColor Yellow
    Write-Host "Attempting manual restart..." -ForegroundColor Yellow
    
    # Fallback: Manual restart
    ssh "$VMUser@$VMIP" "cd $VMPath && pkill -f 'strapi develop' 2>/dev/null; sleep 2; source ~/.nvm/nvm.sh && nvm use 20 && nohup npm run develop > strapi.log 2>&1 &"
    Write-Host "✅ Manual restart initiated" -ForegroundColor Green
}

Write-Host ""
Write-Host "2. Waiting for Strapi to be ready..." -ForegroundColor Blue
Start-Sleep -Seconds 5

# Check if Strapi is running
$statusCheck = ssh "$VMUser@$VMIP" "curl -s -o /dev/null -w '%{http_code}' http://localhost:1337/api 2>/dev/null || echo '000'"
$status = $statusCheck.Trim()

if ($status -eq "200" -or $status -eq "404") {
    Write-Host "✅ Strapi is responding (status: $status)" -ForegroundColor Green
} else {
    Write-Host "⚠️  Strapi may still be starting (status: $status)" -ForegroundColor Yellow
    Write-Host "   Check logs: ssh $VMUser@$VMIP 'tail -f $VMPath/strapi.log'" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Restart complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Useful commands:" -ForegroundColor Cyan
$adminUrl = "http://" + $VMIP + ":1337/admin"
$apiUrl = "http://" + $VMIP + ":1337/api"
$logCmd = "ssh $VMUser@$VMIP 'tail -f $VMPath/strapi.log'"
$statusCmd = "ssh $VMUser@$VMIP 'ps aux | grep strapi | grep -v grep'"
Write-Host "   View logs:     $logCmd" -ForegroundColor White
Write-Host "   Check status:  $statusCmd" -ForegroundColor White
Write-Host "   Access admin:  $adminUrl" -ForegroundColor White
Write-Host "   API:           $apiUrl" -ForegroundColor White
Write-Host ""

