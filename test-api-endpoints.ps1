# Test Strapi API Endpoints
# This script tests all API endpoints to verify content types are registered

$baseUrl = "http://10.0.222.219:1337/api"
$endpoints = @(
    "customers",
    "devices",
    "invoices",
    "subscriptions",
    "support-tickets",
    "remote-commands",
    "mikrotik-devices"
)

Write-Host "Testing Strapi API Endpoints..." -ForegroundColor Cyan
Write-Host "Base URL: $baseUrl`n" -ForegroundColor Gray

$results = @()

foreach ($endpoint in $endpoints) {
    $url = "$baseUrl/$endpoint"
    Write-Host "Testing: $url" -NoNewline
    
    try {
        $response = Invoke-WebRequest -Uri $url -Method GET -UseBasicParsing -ErrorAction Stop
        $status = $response.StatusCode
        $statusText = $response.StatusDescription
        
        if ($status -eq 200 -or $status -eq 401 -or $status -eq 403) {
            Write-Host " - OK ($status $statusText)" -ForegroundColor Green
            $results += [PSCustomObject]@{
                Endpoint = $endpoint
                Status = $status
                StatusText = $statusText
                Registered = "Yes"
            }
        } else {
            Write-Host " - Unexpected ($status $statusText)" -ForegroundColor Yellow
            $results += [PSCustomObject]@{
                Endpoint = $endpoint
                Status = $status
                StatusText = $statusText
                Registered = "Unknown"
            }
        }
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode -eq 404) {
            Write-Host " - NOT FOUND (404)" -ForegroundColor Red
            $results += [PSCustomObject]@{
                Endpoint = $endpoint
                Status = 404
                StatusText = "Not Found"
                Registered = "No"
            }
        } elseif ($statusCode -eq 401 -or $statusCode -eq 403) {
            Write-Host " - Auth Required ($statusCode)" -ForegroundColor Yellow
            $results += [PSCustomObject]@{
                Endpoint = $endpoint
                Status = $statusCode
                StatusText = "Auth Required"
                Registered = "Yes"
            }
        } else {
            Write-Host " - ERROR: $($_.Exception.Message)" -ForegroundColor Red
            $results += [PSCustomObject]@{
                Endpoint = $endpoint
                Status = "Error"
                StatusText = $_.Exception.Message
                Registered = "Unknown"
            }
        }
    }
}

Write-Host "`n=== Test Results ===" -ForegroundColor Cyan
$results | Format-Table -AutoSize

$registered = ($results | Where-Object { $_.Registered -eq "Yes" }).Count
$notRegistered = ($results | Where-Object { $_.Registered -eq "No" }).Count

Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  Registered: $registered" -ForegroundColor Green
Write-Host "  Not Registered: $notRegistered" -ForegroundColor $(if ($notRegistered -gt 0) { "Red" } else { "Green" })

if ($notRegistered -gt 0) {
    Write-Host "`n⚠️  Some content types are not registered in the database." -ForegroundColor Yellow
    Write-Host "   Import them via admin panel or strapi transfer command." -ForegroundColor Yellow
}

