# PowerShell Script to Test SSH and SCP Connectivity
# Usage: .\TEST_SSH_SCP.ps1
# This script helps diagnose SSH/SCP connection issues

param(
    [Parameter(Mandatory=$false)]
    [string]$VMUser = "sarnask8",
    
    [Parameter(Mandatory=$false)]
    [string]$VMIP = "10.0.222.219",
    
    [Parameter(Mandatory=$false)]
    [string]$VMPath = "~/strapi-crm"
)

$ErrorActionPreference = "Continue"

Write-Host "SSH/SCP Connection Diagnostics" -ForegroundColor Cyan
Write-Host "===============================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Target: ${VMUser}@${VMIP}" -ForegroundColor White
Write-Host "Path: ${VMPath}" -ForegroundColor White
Write-Host ""

# Test 1: Check if OpenSSH is installed
Write-Host "Test 1: Checking OpenSSH installation..." -ForegroundColor Yellow
try {
    $sshVersion = ssh -V 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ OpenSSH is installed" -ForegroundColor Green
        Write-Host "   Version: $sshVersion" -ForegroundColor Gray
    } else {
        Write-Host "   ❌ OpenSSH check failed" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ OpenSSH not found: $_" -ForegroundColor Red
    Write-Host "   Install with: Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0" -ForegroundColor Yellow
}
Write-Host ""

# Test 2: Network connectivity (ping)
Write-Host "Test 2: Testing network connectivity..." -ForegroundColor Yellow
try {
    $pingResult = Test-Connection -ComputerName $VMIP -Count 2 -Quiet
    if ($pingResult) {
        Write-Host "   ✅ Host is reachable" -ForegroundColor Green
    } else {
        Write-Host "   ❌ Host is not reachable" -ForegroundColor Red
        Write-Host "   Check network connection and firewall" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ❌ Ping failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 3: SSH connection (with timeout)
Write-Host "Test 3: Testing SSH connection..." -ForegroundColor Yellow
$sshTest = ssh -o ConnectTimeout=10 -o StrictHostKeyChecking=no ${VMUser}@${VMIP} "echo 'SSH_TEST_SUCCESS'" 2>&1
if ($LASTEXITCODE -eq 0 -and $sshTest -match "SSH_TEST_SUCCESS") {
    Write-Host "   ✅ SSH connection successful" -ForegroundColor Green
} else {
    Write-Host "   ❌ SSH connection failed" -ForegroundColor Red
    Write-Host "   Exit code: $LASTEXITCODE" -ForegroundColor Gray
    Write-Host "   Output: $sshTest" -ForegroundColor Gray
    Write-Host ""
    Write-Host "   Common issues:" -ForegroundColor Yellow
    Write-Host "     - Host key verification: ssh ${VMUser}@${VMIP}" -ForegroundColor White
    Write-Host "     - Authentication: Check SSH keys or password" -ForegroundColor White
    Write-Host "     - Remove old host key: ssh-keygen -R ${VMIP}" -ForegroundColor White
}
Write-Host ""

# Test 4: SSH authentication
Write-Host "Test 4: Testing SSH authentication..." -ForegroundColor Yellow
$authTest = ssh -o ConnectTimeout=10 -o BatchMode=yes ${VMUser}@${VMIP} "whoami" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Authentication successful" -ForegroundColor Green
    Write-Host "   User: $authTest" -ForegroundColor Gray
} else {
    Write-Host "   ⚠️  Password/key authentication required" -ForegroundColor Yellow
    Write-Host "   Output: $authTest" -ForegroundColor Gray
}
Write-Host ""

# Test 5: Remote directory access
Write-Host "Test 5: Testing remote directory access..." -ForegroundColor Yellow
$dirTest = ssh ${VMUser}@${VMIP} "test -d ${VMPath} && echo 'EXISTS' || echo 'NOT_EXISTS'" 2>&1
if ($dirTest -match "EXISTS") {
    Write-Host "   ✅ Remote directory exists" -ForegroundColor Green
    $lsTest = ssh ${VMUser}@${VMIP} "ls -la ${VMPath} | head -5" 2>&1
    Write-Host "   Directory contents (first 5):" -ForegroundColor Gray
    $lsTest | ForEach-Object { Write-Host "     $_" -ForegroundColor Gray }
} else {
    Write-Host "   ⚠️  Remote directory does not exist" -ForegroundColor Yellow
    Write-Host "   Will be created on first sync" -ForegroundColor Gray
}
Write-Host ""

# Test 6: SCP file transfer (small test file)
Write-Host "Test 6: Testing SCP file transfer..." -ForegroundColor Yellow
$testFile = Join-Path $env:TEMP "ssh_scp_test_$(Get-Date -Format 'yyyyMMddHHmmss').txt"
"SCP Test File - $(Get-Date)" | Out-File -FilePath $testFile -Encoding UTF8

try {
    $scpOutput = scp $testFile "${VMUser}@${VMIP}:${VMPath}/.ssh_scp_test.txt" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ SCP transfer successful" -ForegroundColor Green
        
        # Verify file on remote
        $verifyTest = ssh ${VMUser}@${VMIP} "test -f ${VMPath}/.ssh_scp_test.txt && echo 'VERIFIED' || echo 'NOT_FOUND'" 2>&1
        if ($verifyTest -match "VERIFIED") {
            Write-Host "   ✅ File verified on remote" -ForegroundColor Green
            # Cleanup
            ssh ${VMUser}@${VMIP} "rm -f ${VMPath}/.ssh_scp_test.txt" 2>&1 | Out-Null
        } else {
            Write-Host "   ⚠️  File transfer succeeded but verification failed" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   ❌ SCP transfer failed" -ForegroundColor Red
        Write-Host "   Exit code: $LASTEXITCODE" -ForegroundColor Gray
        Write-Host "   Error: $scpOutput" -ForegroundColor Gray
    }
} catch {
    Write-Host "   ❌ SCP test failed: $_" -ForegroundColor Red
} finally {
    # Cleanup local test file
    if (Test-Path $testFile) {
        Remove-Item $testFile -Force -ErrorAction SilentlyContinue
    }
}
Write-Host ""

# Test 7: Check SSH config
Write-Host "Test 7: Checking SSH configuration..." -ForegroundColor Yellow
$sshConfigPath = Join-Path $env:USERPROFILE ".ssh\config"
if (Test-Path $sshConfigPath) {
    Write-Host "   ✅ SSH config file exists" -ForegroundColor Green
    $configContent = Get-Content $sshConfigPath -ErrorAction SilentlyContinue
    $hasHost = $configContent | Select-String -Pattern "Host.*strapi-vm|Host.*${VMIP}"
    if ($hasHost) {
        Write-Host "   ✅ Host alias found in config" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  No host alias found (using IP directly)" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ⚠️  SSH config file not found" -ForegroundColor Yellow
    Write-Host "   Location: $sshConfigPath" -ForegroundColor Gray
}
Write-Host ""

# Summary
Write-Host "Diagnostics Summary" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan
Write-Host ""
Write-Host "If all tests passed, SSH/SCP should work correctly." -ForegroundColor Green
Write-Host ""
Write-Host "If tests failed, common solutions:" -ForegroundColor Yellow
Write-Host "  1. First-time connection: ssh ${VMUser}@${VMIP}" -ForegroundColor White
Write-Host "  2. Host key issues: ssh-keygen -R ${VMIP}" -ForegroundColor White
Write-Host "  3. Authentication: Set up SSH keys or use password" -ForegroundColor White
Write-Host "  4. Firewall: Ensure port 22 is open" -ForegroundColor White
Write-Host "  5. Network: Verify VM is accessible" -ForegroundColor White
Write-Host ""

