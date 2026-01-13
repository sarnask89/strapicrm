# PowerShell Script to Deploy Test & Debug Scripts to VM
# Usage: .\DEPLOY_TEST_DEBUG_TO_VM.ps1

$VMUser = "sarnask8"
$VMHost = "10.0.222.219"
$VMPath = "~/strapi-crm"

$ErrorActionPreference = "Stop"

Write-Host "Deploying Test & Debug Scripts to VM..." -ForegroundColor Green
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
    exit 1
}
Write-Host "✅ SSH connection successful" -ForegroundColor Green
Write-Host ""

# Files to deploy
$filesToDeploy = @(
    @{Local="scripts/test-services.js"; Remote="${VMPath}/scripts/test-services.js"; Description="Test Services Script"},
    @{Local="scripts/start-with-debug.js"; Remote="${VMPath}/scripts/start-with-debug.js"; Description="Debug Starter Script"},
    @{Local="BROWSER_DEBUGGING_GUIDE.md"; Remote="${VMPath}/BROWSER_DEBUGGING_GUIDE.md"; Description="Browser Debugging Guide"},
    @{Local="TEST_DEBUG_QUICK_START.md"; Remote="${VMPath}/TEST_DEBUG_QUICK_START.md"; Description="Quick Start Guide"},
    @{Local="TEST_DEBUG_SETUP_COMPLETE.md"; Remote="${VMPath}/TEST_DEBUG_SETUP_COMPLETE.md"; Description="Setup Summary"}
)

# Check if files exist locally
Write-Host "Checking local files..." -ForegroundColor Yellow
$missingFiles = @()
foreach ($file in $filesToDeploy) {
    if (Test-Path $file.Local) {
        Write-Host "  ✅ $($file.Description)" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Missing: $($file.Local)" -ForegroundColor Red
        $missingFiles += $file.Local
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host ""
    Write-Host "❌ Some files are missing. Cannot deploy." -ForegroundColor Red
    exit 1
}
Write-Host ""

# Deploy files
Write-Host "Deploying files to VM..." -ForegroundColor Yellow
$deployErrors = @()

foreach ($file in $filesToDeploy) {
    Write-Host "  Deploying: $($file.Description)..." -ForegroundColor Cyan
    $scpOutput = scp $file.Local "${VMUser}@${VMHost}:$($file.Remote)" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "    ✅ Deployed successfully" -ForegroundColor Green
    } else {
        Write-Host "    ❌ Failed to deploy" -ForegroundColor Red
        Write-Host "    Error: $scpOutput" -ForegroundColor Red
        $deployErrors += "$($file.Description) : $scpOutput"
    }
}

Write-Host ""

# Update package.json on VM (add test/debug scripts)
Write-Host "Updating package.json on VM..." -ForegroundColor Yellow
$packageJsonUpdate = @"
# Add test and debug scripts to package.json
cd ${VMPath}
if [ -f package.json ]; then
    # Check if scripts already exist
    if ! grep -q '"test":' package.json; then
        # Use sed to add scripts before the closing brace of scripts section
        # This is a simplified approach - may need manual editing
        echo 'Scripts section found. Please manually add:'
        echo '  "debug": "node scripts/start-with-debug.js",'
        echo '  "test": "node scripts/test-services.js",'
        echo '  "test:local": "node scripts/test-services.js http://localhost:1337",'
        echo '  "test:vm": "node scripts/test-services.js http://10.0.222.219:1337"'
    else
        echo 'Test/debug scripts already exist in package.json'
    fi
else
    echo 'package.json not found'
fi
"@

$updateResult = ssh ${VMUser}@${VMHost} $packageJsonUpdate 2>&1
Write-Host "  $updateResult" -ForegroundColor Gray

Write-Host ""

# Report results
if ($deployErrors.Count -gt 0) {
    Write-Host "⚠️  Deployment completed with errors:" -ForegroundColor Yellow
    foreach ($error in $deployErrors) {
        Write-Host "   - $error" -ForegroundColor Red
    }
    Write-Host ""
    exit 1
}

Write-Host "✅ All files deployed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps on VM:" -ForegroundColor Cyan
Write-Host "  ssh ${VMUser}@${VMHost}" -ForegroundColor White
Write-Host "  cd ${VMPath}" -ForegroundColor White
Write-Host "  source ~/.nvm/nvm.sh && nvm use 20" -ForegroundColor White
Write-Host "  npm run test" -ForegroundColor White
Write-Host ""



