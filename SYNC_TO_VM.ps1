# PowerShell Script to Sync strapi-crm-cp to VM
# Usage: .\SYNC_TO_VM.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$VMUser = "sarnask8",
    
    [Parameter(Mandatory=$false)]
    [string]$VMIP = "10.0.222.219",
    
    [Parameter(Mandatory=$false)]
    [string]$VMPath = "~/strapi-crm"
)

$ErrorActionPreference = "Stop"

Write-Host "Syncing strapi-crm-cp to VM" -ForegroundColor Cyan
Write-Host "============================" -ForegroundColor Cyan
Write-Host ""

# Check if OpenSSH is available
Write-Host "Checking OpenSSH..." -ForegroundColor Blue
try {
    $sshVersion = ssh -V 2>&1
    Write-Host "OpenSSH available" -ForegroundColor Green
} catch {
    Write-Host "OpenSSH not found. Installing..." -ForegroundColor Yellow
    Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0
    Write-Host "OpenSSH installed" -ForegroundColor Green
}
Write-Host ""

# Get project root
$projectRoot = $PSScriptRoot
Write-Host "Project root: $projectRoot" -ForegroundColor Blue
Write-Host ""

# Files and directories to sync (excluding node_modules, dist, .tmp, etc.)
$itemsToSync = @(
    "src",
    "config",
    "public",
    "package.json",
    "package-lock.json",
    "tsconfig.json"
)

Write-Host "Syncing files to VM..." -ForegroundColor Blue
Write-Host "   VM: ${VMUser}@${VMIP}" -ForegroundColor White
Write-Host "   Path: ${VMPath}" -ForegroundColor White
Write-Host ""

# Test SSH connection first
Write-Host "Testing SSH connection..." -ForegroundColor Yellow
$sshTest = ssh -o ConnectTimeout=10 -o BatchMode=yes ${VMUser}@${VMIP} "echo 'SSH connection successful'" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ SSH connection failed!" -ForegroundColor Red
    Write-Host "Error output: $sshTest" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "  1. Host key verification - Run: ssh ${VMUser}@${VMIP}" -ForegroundColor White
    Write-Host "  2. Authentication - Check SSH keys or password" -ForegroundColor White
    Write-Host "  3. Network connectivity - Ping ${VMIP}" -ForegroundColor White
    exit 1
}
Write-Host "✅ SSH connection successful" -ForegroundColor Green
Write-Host ""

# Create remote directory if it doesn't exist
Write-Host "Creating remote directory..." -ForegroundColor Yellow
$mkdirResult = ssh ${VMUser}@${VMIP} "mkdir -p ${VMPath}" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to create remote directory!" -ForegroundColor Red
    Write-Host "Error: $mkdirResult" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Remote directory ready" -ForegroundColor Green
Write-Host ""

# Sync each item
$syncErrors = @()
foreach ($item in $itemsToSync) {
    $localPath = Join-Path $projectRoot $item
    if (Test-Path $localPath) {
        Write-Host "Syncing $item..." -ForegroundColor Yellow
        if (Test-Path $localPath -PathType Container) {
            # Directory
            $scpOutput = scp -r $localPath "${VMUser}@${VMIP}:${VMPath}/" 2>&1
            $scpExitCode = $LASTEXITCODE
        } else {
            # File
            $scpOutput = scp $localPath "${VMUser}@${VMIP}:${VMPath}/" 2>&1
            $scpExitCode = $LASTEXITCODE
        }
        
        if ($scpExitCode -eq 0) {
            Write-Host "✅ $item synced" -ForegroundColor Green
        } else {
            Write-Host "❌ Failed to sync $item" -ForegroundColor Red
            Write-Host "   Error: $scpOutput" -ForegroundColor Red
            $syncErrors += "$item : $scpOutput"
        }
    } else {
        Write-Host "⚠️  $item not found, skipping" -ForegroundColor Yellow
    }
}

# Sync deployment scripts
Write-Host ""
Write-Host "Syncing deployment scripts..." -ForegroundColor Yellow
$deployScripts = @(
    "VM_DEPLOY.sh",
    "VM_ONE_COMMAND.sh",
    "VM_NGINX.conf"
)
foreach ($script in $deployScripts) {
    $scriptPath = Join-Path $projectRoot $script
    if (Test-Path $scriptPath) {
        Write-Host "Syncing $script..." -ForegroundColor Yellow
        $scpOutput = scp $scriptPath "${VMUser}@${VMIP}:${VMPath}/" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ $script synced" -ForegroundColor Green
        } else {
            Write-Host "❌ Failed to sync $script" -ForegroundColor Red
            Write-Host "   Error: $scpOutput" -ForegroundColor Red
            $syncErrors += "$script : $scpOutput"
        }
    }
}

Write-Host ""

# Report summary
if ($syncErrors.Count -gt 0) {
    Write-Host "⚠️  Sync completed with errors:" -ForegroundColor Yellow
    foreach ($error in $syncErrors) {
        Write-Host "   - $error" -ForegroundColor Red
    }
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "Sync complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps - Run these commands on VM:" -ForegroundColor Cyan
Write-Host ""
Write-Host "# Connect to VM" -ForegroundColor Yellow
Write-Host "ssh ${VMUser}@${VMIP}" -ForegroundColor White
Write-Host ""
Write-Host "# Navigate to project" -ForegroundColor Yellow
Write-Host "cd ${VMPath}" -ForegroundColor White
Write-Host ""
Write-Host "# Run deployment" -ForegroundColor Yellow
Write-Host "chmod +x VM_ONE_COMMAND.sh" -ForegroundColor White
Write-Host "./VM_ONE_COMMAND.sh" -ForegroundColor White
Write-Host ""
Write-Host "Ready to deploy!" -ForegroundColor Green
