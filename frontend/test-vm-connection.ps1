# VM Connection Diagnostic Script
# Tests connectivity to the Strapi backend on VM

$VM_IP = "10.0.222.219"
$VM_USER = "sarnask8"
$VM_PORT = 1337
$API_URL = "http://${VM_IP}:${VM_PORT}"

Write-Host "=== VM Connection Diagnostics ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Ping VM
Write-Host "1. Testing VM connectivity (ping)..." -ForegroundColor Yellow
$pingResult = Test-Connection -ComputerName $VM_IP -Count 2 -Quiet
if ($pingResult) {
    Write-Host "   ✓ VM is reachable" -ForegroundColor Green
} else {
    Write-Host "   ✗ VM is NOT reachable" -ForegroundColor Red
    Write-Host "   Check network connection or firewall settings" -ForegroundColor Yellow
}

Write-Host ""

# Test 2: Check Strapi API endpoint
Write-Host "2. Testing Strapi API endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "${API_URL}/api" -Method Get -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    Write-Host "   ✓ Strapi API is responding (Status: $($response.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Strapi API is NOT responding" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "   Make sure Strapi is running on the VM:" -ForegroundColor Yellow
    Write-Host "   ssh ${VM_USER}@${VM_IP}" -ForegroundColor Cyan
    Write-Host "   source ~/.nvm/nvm.sh && nvm use 20" -ForegroundColor Cyan
    Write-Host "   cd ~/strapi-crm && npm run develop" -ForegroundColor Cyan
}

Write-Host ""

# Test 3: Check Strapi admin panel
Write-Host "3. Testing Strapi admin panel..." -ForegroundColor Yellow
try {
    $adminResponse = Invoke-WebRequest -Uri "${API_URL}/admin" -Method Get -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    Write-Host "   ✓ Admin panel is accessible (Status: $($adminResponse.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Admin panel is NOT accessible" -ForegroundColor Red
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "   Status Code: $statusCode" -ForegroundColor Yellow
    } else {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

Write-Host ""

# Test 4: Check specific API endpoints
Write-Host "4. Testing API endpoints..." -ForegroundColor Yellow
$endpoints = @("customers", "devices", "subscriptions", "invoices")
foreach ($endpoint in $endpoints) {
    try {
        $endpointResponse = Invoke-WebRequest -Uri "${API_URL}/api/${endpoint}" -Method Get -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
        Write-Host "   ✓ /api/${endpoint} - Status: $($endpointResponse.StatusCode)" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response) {
            $statusCode = $_.Exception.Response.StatusCode.value__
            if ($statusCode -eq 403) {
                Write-Host "   ⚠ /api/${endpoint} - 403 Forbidden (permissions need to be configured)" -ForegroundColor Yellow
            } elseif ($statusCode -eq 404) {
                Write-Host "   ✗ /api/${endpoint} - 404 Not Found (content type not registered)" -ForegroundColor Red
            } else {
                Write-Host "   ✗ /api/${endpoint} - Error: $statusCode" -ForegroundColor Red
            }
        } else {
            Write-Host "   ✗ /api/${endpoint} - Connection error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Frontend Configuration:" -ForegroundColor Yellow
Write-Host "  API URL: $API_URL/api" -ForegroundColor White
Write-Host ""
Write-Host "To fix issues:" -ForegroundColor Yellow
Write-Host "  1. SSH into VM: ssh ${VM_USER}@${VM_IP}" -ForegroundColor Cyan
Write-Host "  2. Start Strapi: cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && npm run develop" -ForegroundColor Cyan
Write-Host "  3. Configure permissions in Strapi admin: ${API_URL}/admin" -ForegroundColor Cyan

