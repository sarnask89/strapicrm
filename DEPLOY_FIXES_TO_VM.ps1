# PowerShell script to deploy API and Roles fixes to VM
# Usage: .\DEPLOY_FIXES_TO_VM.ps1

$ErrorActionPreference = "Stop"

$VMUser = "sarnask8"
$VMHost = "10.0.222.219"
$VMPath = "~/strapi-crm"

Write-Host "Deploying API and Roles fixes to VM..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Test SSH connection first
Write-Host "Testing SSH connection..." -ForegroundColor Yellow
$sshTest = ssh -o ConnectTimeout=10 -o BatchMode=yes ${VMUser}@${VMHost} "echo 'SSH OK'" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ SSH connection failed!" -ForegroundColor Red
    Write-Host "Error: $sshTest" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting:" -ForegroundColor Yellow
    Write-Host "  1. Test connection: ssh ${VMUser}@${VMHost}" -ForegroundColor White
    Write-Host "  2. Check host key: ssh-keygen -R ${VMHost}" -ForegroundColor White
    Write-Host "  3. Verify network: ping ${VMHost}" -ForegroundColor White
    exit 1
}
Write-Host "✅ SSH connection successful" -ForegroundColor Green
Write-Host ""

# Deploy policies
Write-Host "1. Deploying policies..." -ForegroundColor Yellow
$policyPath = "src/policies"
if (Test-Path $policyPath) {
    $scpOutput = scp -r $policyPath "${VMUser}@${VMHost}:${VMPath}/src/" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Policies deployed" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Failed to deploy policies" -ForegroundColor Red
        Write-Host "   Error: $scpOutput" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "   ⚠️  Policies directory not found, skipping" -ForegroundColor Yellow
}

# Deploy route files
Write-Host "2. Deploying route files..." -ForegroundColor Yellow
$routes = @(
    @{Path="src/api/mikrotik-device/routes/custom-mikrotik-device.js"; Remote="${VMPath}/src/api/mikrotik-device/routes/"},
    @{Path="src/api/device/routes/custom-device.js"; Remote="${VMPath}/src/api/device/routes/"},
    @{Path="src/api/invoice/routes/custom-invoice.js"; Remote="${VMPath}/src/api/invoice/routes/"},
    @{Path="src/api/subscription/routes/custom-subscription.js"; Remote="${VMPath}/src/api/subscription/routes/"},
    @{Path="src/api/remote-command/routes/custom-remote-command.js"; Remote="${VMPath}/src/api/remote-command/routes/"}
)

$deployErrors = @()
foreach ($route in $routes) {
    if (Test-Path $route.Path) {
        $scpOutput = scp $route.Path "${VMUser}@${VMHost}:$($route.Remote)" 2>&1
        if ($LASTEXITCODE -eq 0) {
            $fileName = Split-Path $route.Path -Leaf
            Write-Host "   ✅ $fileName" -ForegroundColor Green
        } else {
            $fileName = Split-Path $route.Path -Leaf
            Write-Host "   ❌ Failed: $fileName" -ForegroundColor Red
            Write-Host "      Error: $scpOutput" -ForegroundColor Red
            $deployErrors += "$fileName : $scpOutput"
        }
    } else {
        $fileName = Split-Path $route.Path -Leaf
        Write-Host "   ⚠️  Not found: $fileName" -ForegroundColor Yellow
    }
}

Write-Host ""

# Report results
if ($deployErrors.Count -gt 0) {
    Write-Host "❌ Deployment completed with errors:" -ForegroundColor Red
    foreach ($error in $deployErrors) {
        Write-Host "   - $error" -ForegroundColor Red
    }
    exit 1
}

Write-Host "✅ Files deployed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps on VM:" -ForegroundColor Cyan
Write-Host "  ssh ${VMUser}@${VMHost}" -ForegroundColor White
Write-Host "  cd ${VMPath}" -ForegroundColor White
Write-Host "  npm run build" -ForegroundColor White
Write-Host "  # Restart Strapi (adjust based on your setup)" -ForegroundColor White
Write-Host "  pm2 restart strapi || npm run develop" -ForegroundColor White

