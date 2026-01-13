# Test Frontend Application
# This script tests the frontend application endpoints

Write-Host "Testing Frontend Application..." -ForegroundColor Cyan

# Test if frontend dev server is running
$devUrl = "http://localhost:3000"
$prodUrl = "http://10.0.222.219:3000"

Write-Host "`n1. Testing Frontend Dev Server (localhost:3000)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri $devUrl -Method GET -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✓ Dev server is running" -ForegroundColor Green
    Write-Host "   Status: $($response.StatusCode) $($response.StatusDescription)" -ForegroundColor Gray
    Write-Host "   Content-Type: $($response.Headers['Content-Type'])" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Dev server is not running" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
}

Write-Host "`n2. Testing Frontend on VM (10.0.222.219:3000)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri $prodUrl -Method GET -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✓ Frontend is accessible on VM" -ForegroundColor Green
    Write-Host "   Status: $($response.StatusCode) $($response.StatusDescription)" -ForegroundColor Gray
    Write-Host "   Content-Type: $($response.Headers['Content-Type'])" -ForegroundColor Gray
    
    # Check if HTML content is returned
    if ($response.Content -match "<!DOCTYPE html>" -or $response.Content -match "<html") {
        Write-Host "   ✓ Valid HTML content returned" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ Warning: Response may not be HTML" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ✗ Frontend is not accessible on VM" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Gray
}

Write-Host "`n3. Testing Frontend API Proxy..." -ForegroundColor Yellow
try {
    # Test if proxy is working (should proxy to Strapi)
    $proxyUrl = "$devUrl/api/customers"
    $response = Invoke-WebRequest -Uri $proxyUrl -Method GET -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✓ API proxy is working" -ForegroundColor Green
    Write-Host "   Status: $($response.StatusCode)" -ForegroundColor Gray
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 404) {
        Write-Host "   ⚠ API endpoint returns 404 (content type may not be registered)" -ForegroundColor Yellow
    } elseif ($statusCode -eq 401 -or $statusCode -eq 403) {
        Write-Host "   ✓ API proxy is working (auth required)" -ForegroundColor Green
    } else {
        Write-Host "   ✗ API proxy error: $statusCode" -ForegroundColor Red
    }
}

Write-Host "`n=== Frontend Test Complete ===" -ForegroundColor Cyan

