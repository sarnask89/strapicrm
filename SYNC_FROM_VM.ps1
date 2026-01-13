# PowerShell Script to Sync FROM VM to Local
# Downloads files from VM to local workspace
# Usage: .\SYNC_FROM_VM.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$VMUser = "sarnask8",
    
    [Parameter(Mandatory=$false)]
    [string]$VMIP = "10.0.222.219",
    
    [Parameter(Mandatory=$false)]
    [string]$VMPath = "~/strapi-crm",
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipNodeModules = $true,
    
    [Parameter(Mandatory=$false)]
    [switch]$SkipDist = $true
)

$ErrorActionPreference = "Continue"

Write-Host "🔄 Syncing FROM VM to Local" -ForegroundColor Cyan
Write-Host "============================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Source (VM): ${VMUser}@${VMIP}:${VMPath}" -ForegroundColor White
Write-Host "Destination: $(Get-Location)" -ForegroundColor White
Write-Host ""

# Test SSH connection
Write-Host "Testing SSH connection..." -ForegroundColor Yellow
try {
    $sshTest = ssh -o ConnectTimeout=10 -o BatchMode=yes ${VMUser}@${VMIP} "echo 'OK'" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ SSH connection successful" -ForegroundColor Green
    } else {
        Write-Host "❌ SSH connection failed: $sshTest" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ SSH connection failed: $_" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Get project root
$projectRoot = Get-Location
Write-Host "Local project root: $projectRoot" -ForegroundColor Blue
Write-Host ""

# Items to sync FROM VM
$itemsToSync = @(
    @{Path="src"; Type="directory"; Description="Source code"},
    @{Path="config"; Type="directory"; Description="Configuration"},
    @{Path="scripts"; Type="directory"; Description="Scripts"},
    @{Path="package.json"; Type="file"; Description="Package.json"},
    @{Path="package-lock.json"; Type="file"; Description="Package lock"},
    @{Path="tsconfig.json"; Type="file"; Description="TypeScript config"}
)

Write-Host "📋 Files to sync:" -ForegroundColor Cyan
foreach ($item in $itemsToSync) {
    Write-Host "   - $($item.Description) ($($item.Path))" -ForegroundColor Gray
}
Write-Host ""

# Confirm
$confirm = Read-Host "Continue? (Y/N)"
if ($confirm -ne "Y" -and $confirm -ne "y") {
    Write-Host "❌ Sync cancelled" -ForegroundColor Red
    exit 0
}
Write-Host ""

$syncErrors = @()
$syncSuccess = 0

# Sync each item FROM VM
foreach ($item in $itemsToSync) {
    Write-Host "📥 Syncing $($item.Description)..." -ForegroundColor Yellow
    
    $remotePath = "${VMUser}@${VMIP}:${VMPath}/$($item.Path)"
    $localPath = Join-Path $projectRoot $item.Path
    
    # Check if remote exists
    $exists = ssh ${VMUser}@${VMIP} "test -e ${VMPath}/$($item.Path) && echo 'exists' || echo 'notfound'" 2>&1
    
    if ($exists -match "exists") {
        try {
            if ($item.Type -eq "directory") {
                # Create local directory
                if (-not (Test-Path $localPath)) {
                    New-Item -ItemType Directory -Path $localPath -Force | Out-Null
                }
                # Sync directory
                $scpOutput = scp -r $remotePath "$localPath/.." 2>&1
            } else {
                # Sync file
                $parentDir = Split-Path $localPath -Parent
                if (-not (Test-Path $parentDir)) {
                    New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
                }
                $scpOutput = scp $remotePath $localPath 2>&1
            }
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "   ✅ $($item.Description) synced" -ForegroundColor Green
                $syncSuccess++
            } else {
                Write-Host "   ❌ Failed: $scpOutput" -ForegroundColor Red
                $syncErrors += "$($item.Path) : $scpOutput"
            }
        } catch {
            Write-Host "   ❌ Error: $_" -ForegroundColor Red
            $syncErrors += "$($item.Path) : $_"
        }
    } else {
        Write-Host "   ⚠️  Not found on VM, skipping" -ForegroundColor Yellow
    }
}

# Sync documentation files (optional)
Write-Host ""
Write-Host "📄 Syncing documentation files..." -ForegroundColor Yellow
$docPatterns = @("*.md", "*.txt")
foreach ($pattern in $docPatterns) {
    try {
        $files = ssh ${VMUser}@${VMIP} "find ${VMPath} -maxdepth 1 -name '$pattern' -type f" 2>&1
        if ($files) {
            $fileList = $files -split "`n"
            foreach ($file in $fileList) {
                if ($file -and $file.Trim()) {
                    $fileName = Split-Path $file -Leaf
                    $scpOutput = scp "${VMUser}@${VMIP}:$file" (Join-Path $projectRoot $fileName) 2>&1
                    if ($LASTEXITCODE -eq 0) {
                        Write-Host "   ✅ $fileName" -ForegroundColor Green
                    }
                }
            }
        }
    } catch {
        # Ignore errors for optional files
    }
}

Write-Host ""

# Summary
Write-Host "📊 Sync Summary" -ForegroundColor Cyan
Write-Host "===============" -ForegroundColor Cyan
Write-Host "✅ Successfully synced: $syncSuccess" -ForegroundColor Green
if ($syncErrors.Count -gt 0) {
    Write-Host "❌ Errors: $($syncErrors.Count)" -ForegroundColor Red
    foreach ($error in $syncErrors) {
        Write-Host "   - $error" -ForegroundColor Red
    }
} else {
    Write-Host "✅ No errors" -ForegroundColor Green
}
Write-Host ""

Write-Host "✨ Sync complete!" -ForegroundColor Green
