# Seed Example Data via API (PowerShell)
# 
# This script populates content types with example data using REST API calls.
#
# Usage:
#   .\seed-via-api.ps1
#
# Or with custom API URL:
#   $env:API_URL="http://localhost:1337/api"; .\seed-via-api.ps1

param(
    [string]$ApiUrl = $env:API_URL,
    [string]$JwtToken = $env:JWT_TOKEN
)

if (-not $ApiUrl) {
    $ApiUrl = "http://localhost:1337/api"
}

Write-Host "🌱 Starting data seeding via API..." -ForegroundColor Cyan
Write-Host "API URL: $ApiUrl`n" -ForegroundColor Gray

# Helper function to format dates
function Format-Date {
    param([int]$DaysAgo = 0)
    $date = (Get-Date).AddDays(-$DaysAgo)
    return $date.ToString("yyyy-MM-dd")
}

function Format-DateTime {
    param([int]$MinutesAgo = 0)
    $date = (Get-Date).AddMinutes(-$MinutesAgo)
    return $date.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
}

# Helper function to make HTTP requests
function Invoke-ApiRequest {
    param(
        [string]$Method,
        [string]$Endpoint,
        [object]$Data = $null
    )
    
    $uri = "$ApiUrl$Endpoint"
    $headers = @{
        "Content-Type" = "application/json"
    }
    
    if ($JwtToken) {
        $headers["Authorization"] = "Bearer $JwtToken"
    }
    
    try {
        $body = $null
        if ($Data) {
            $body = (@{ data = $Data } | ConvertTo-Json -Depth 10)
        }
        
        $response = Invoke-RestMethod -Uri $uri -Method $Method -Headers $headers -Body $body -ErrorAction Stop
        return $response
    }
    catch {
        $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue
        if ($errorResponse) {
            throw "HTTP Error: $($errorResponse.error.message)"
        }
        throw $_.Exception.Message
    }
}

$createdIds = @{
    customers = @()
    mikrotikDevices = @()
    subscriptions = @()
    devices = @()
    invoices = @()
    tickets = @()
    commands = @()
}

try {
    # ============================================
    # 1. CREATE CUSTOMERS
    # ============================================
    Write-Host "📋 Creating customers..." -ForegroundColor Yellow
    
    $customers = @(
        @{
            customerId = "CUST001"
            firstName = "Jan"
            lastName = "Kowalski"
            email = "jan.kowalski@example.com"
            phone = "+48123456789"
            address = "ul. Warszawska 15"
            city = "Warszawa"
            postalCode = "00-001"
            terc = "1465011"
            simc = "0918123"
            accountStatus = "active"
            registrationDate = Format-Date -DaysAgo 365
        },
        @{
            customerId = "CUST002"
            firstName = "Anna"
            lastName = "Nowak"
            email = "anna.nowak@example.com"
            phone = "+48987654321"
            address = "ul. Krakowska 42"
            city = "Kraków"
            postalCode = "30-001"
            terc = "1261011"
            simc = "0950123"
            accountStatus = "active"
            registrationDate = Format-Date -DaysAgo 180
        },
        @{
            customerId = "CUST003"
            firstName = "Piotr"
            lastName = "Wiśniewski"
            email = "piotr.wisniewski@example.com"
            phone = "+48555666777"
            address = "ul. Gdańska 7"
            city = "Gdańsk"
            postalCode = "80-001"
            terc = "2261011"
            simc = "0980123"
            accountStatus = "pending"
            registrationDate = Format-Date -DaysAgo 30
        },
        @{
            customerId = "CUST004"
            firstName = "Maria"
            lastName = "Dąbrowska"
            email = "maria.dabrowska@example.com"
            phone = "+48777888999"
            address = "ul. Poznańska 33"
            city = "Poznań"
            postalCode = "60-001"
            terc = "3064011"
            simc = "0970123"
            accountStatus = "active"
            registrationDate = Format-Date -DaysAgo 120
        },
        @{
            customerId = "CUST005"
            firstName = "Tomasz"
            lastName = "Lewandowski"
            email = "tomasz.lewandowski@example.com"
            phone = "+48111222333"
            address = "ul. Wrocławska 88"
            city = "Wrocław"
            postalCode = "50-001"
            terc = "0264011"
            simc = "0987123"
            accountStatus = "suspended"
            registrationDate = Format-Date -DaysAgo 240
        }
    )
    
    foreach ($customerData in $customers) {
        try {
            $response = Invoke-ApiRequest -Method "POST" -Endpoint "/customers" -Data $customerData
            $createdIds.customers += $response.data.id
            Write-Host "   ✅ Created customer: $($customerData.firstName) $($customerData.lastName) (ID: $($response.data.id))" -ForegroundColor Green
        }
        catch {
            Write-Host "   ⚠️  Error creating customer $($customerData.customerId): $_" -ForegroundColor Yellow
        }
    }
    
    # ============================================
    # 2. CREATE MIKROTIK DEVICES
    # ============================================
    Write-Host "`n📡 Creating MikroTik devices..." -ForegroundColor Yellow
    
    $mikrotikDevices = @(
        @{
            deviceName = "Router-GW-01"
            ipAddress = "192.168.1.1"
            username = "admin"
            password = "admin123"
            apiPort = 8728
            httpsPort = 443
            deviceType = "Router"
            model = "CCR1009-7G-1C-1S+"
            firmwareVersion = "7.12"
            location = "Data Center Warszawa"
            latitude = 52.2297
            longitude = 21.0122
            snmpCommunity = "public"
            snmpPort = 161
            snmpVersion = "v2c"
        },
        @{
            deviceName = "Switch-Core-01"
            ipAddress = "192.168.1.2"
            username = "admin"
            password = "admin123"
            apiPort = 8728
            httpsPort = 443
            deviceType = "Switch"
            model = "CRS326-24G-2S+"
            firmwareVersion = "7.12"
            location = "Data Center Warszawa"
            latitude = 52.2297
            longitude = 21.0122
            snmpCommunity = "public"
            snmpPort = 161
            snmpVersion = "v2c"
        }
    )
    
    foreach ($deviceData in $mikrotikDevices) {
        try {
            $response = Invoke-ApiRequest -Method "POST" -Endpoint "/mikrotik-devices" -Data $deviceData
            $createdIds.mikrotikDevices += $response.data.id
            Write-Host "   ✅ Created MikroTik device: $($deviceData.deviceName) (ID: $($response.data.id))" -ForegroundColor Green
        }
        catch {
            Write-Host "   ⚠️  Error creating MikroTik device $($deviceData.deviceName): $_" -ForegroundColor Yellow
        }
    }
    
    # ============================================
    # 3. CREATE SUBSCRIPTIONS
    # ============================================
    Write-Host "`n💳 Creating subscriptions..." -ForegroundColor Yellow
    
    $subscriptions = @(
        @{
            planName = "Internet 100/10"
            bandwidthDown = 100
            bandwidthUp = 10
            price = 49.99
            currency = "PLN"
            billingCycle = "monthly"
            startDate = Format-Date -DaysAgo 365
            renewalDate = Format-Date -DaysAgo -30
            customer = $createdIds.customers[0]
        },
        @{
            planName = "Internet 200/20"
            bandwidthDown = 200
            bandwidthUp = 20
            price = 79.99
            currency = "PLN"
            billingCycle = "monthly"
            startDate = Format-Date -DaysAgo 180
            renewalDate = Format-Date -DaysAgo -15
            customer = $createdIds.customers[1]
        },
        @{
            planName = "Internet 500/50"
            bandwidthDown = 500
            bandwidthUp = 50
            price = 129.99
            currency = "PLN"
            billingCycle = "monthly"
            startDate = Format-Date -DaysAgo 120
            renewalDate = Format-Date -DaysAgo -5
            customer = $createdIds.customers[3]
        },
        @{
            planName = "Internet 1000/100"
            bandwidthDown = 1000
            bandwidthUp = 100
            price = 199.99
            currency = "PLN"
            billingCycle = "monthly"
            startDate = Format-Date -DaysAgo 240
            renewalDate = Format-Date -DaysAgo -60
            customer = $createdIds.customers[4]
        }
    )
    
    foreach ($subData in $subscriptions) {
        try {
            $response = Invoke-ApiRequest -Method "POST" -Endpoint "/subscriptions" -Data $subData
            $createdIds.subscriptions += $response.data.id
            Write-Host "   ✅ Created subscription: $($subData.planName) (ID: $($response.data.id))" -ForegroundColor Green
        }
        catch {
            Write-Host "   ⚠️  Error creating subscription: $_" -ForegroundColor Yellow
        }
    }
    
    # ============================================
    # 4. CREATE DEVICES
    # ============================================
    Write-Host "`n📱 Creating devices..." -ForegroundColor Yellow
    
    $devices = @(
        @{
            deviceId = "DEV001"
            hostname = "customer-001-router"
            deviceType = "Router"
            macAddress = "00:11:22:33:44:55"
            ipAddress = "192.168.10.1"
            location = "Customer premises - Warszawa"
            installationDate = Format-Date -DaysAgo 365
            lastSeen = Format-DateTime -MinutesAgo 5
            status = "online"
            customer = $createdIds.customers[0]
            subscription = $createdIds.subscriptions[0]
            mikrotikDevice = $createdIds.mikrotikDevices[0]
        },
        @{
            deviceId = "DEV002"
            hostname = "customer-002-gpon"
            deviceType = "GPON"
            macAddress = "00:11:22:33:44:56"
            ipAddress = "192.168.20.1"
            location = "Customer premises - Kraków"
            installationDate = Format-Date -DaysAgo 180
            lastSeen = Format-DateTime -MinutesAgo 10
            status = "online"
            customer = $createdIds.customers[1]
            subscription = $createdIds.subscriptions[1]
        },
        @{
            deviceId = "DEV003"
            hostname = "customer-004-pc"
            deviceType = "PC"
            macAddress = "AA:BB:CC:DD:EE:01"
            ipAddress = "192.168.30.100"
            location = "Customer premises - Poznań"
            installationDate = Format-Date -DaysAgo 120
            lastSeen = Format-DateTime -MinutesAgo 120
            status = "offline"
            customer = $createdIds.customers[3]
            subscription = $createdIds.subscriptions[2]
        },
        @{
            deviceId = "DEV004"
            hostname = "customer-005-switch"
            deviceType = "Switch"
            macAddress = "AA:BB:CC:DD:EE:02"
            ipAddress = "192.168.40.1"
            location = "Customer premises - Wrocław"
            installationDate = Format-Date -DaysAgo 240
            lastSeen = Format-DateTime -MinutesAgo 1440
            status = "maintenance"
            customer = $createdIds.customers[4]
            subscription = $createdIds.subscriptions[3]
        }
    )
    
    foreach ($deviceData in $devices) {
        try {
            $response = Invoke-ApiRequest -Method "POST" -Endpoint "/devices" -Data $deviceData
            $createdIds.devices += $response.data.id
            Write-Host "   ✅ Created device: $($deviceData.hostname) (ID: $($response.data.id))" -ForegroundColor Green
        }
        catch {
            Write-Host "   ⚠️  Error creating device $($deviceData.deviceId): $_" -ForegroundColor Yellow
        }
    }
    
    # ============================================
    # 5. CREATE INVOICES
    # ============================================
    Write-Host "`n🧾 Creating invoices..." -ForegroundColor Yellow
    
    $invoices = @(
        @{
            invoiceNumber = "INV-2025-001"
            amount = 49.99
            currency = "PLN"
            issueDate = Format-Date -DaysAgo 30
            dueDate = Format-Date -DaysAgo -15
            paidDate = Format-Date -DaysAgo -10
            items = @(
                @{
                    description = "Internet 100/10 - Monthly subscription"
                    quantity = 1
                    price = 49.99
                }
            )
            notes = "Payment received via bank transfer"
            customer = $createdIds.customers[0]
            subscription = $createdIds.subscriptions[0]
        },
        @{
            invoiceNumber = "INV-2025-002"
            amount = 79.99
            currency = "PLN"
            issueDate = Format-Date -DaysAgo 30
            dueDate = Format-Date -DaysAgo -15
            items = @(
                @{
                    description = "Internet 200/20 - Monthly subscription"
                    quantity = 1
                    price = 79.99
                }
            )
            customer = $createdIds.customers[1]
            subscription = $createdIds.subscriptions[1]
        },
        @{
            invoiceNumber = "INV-2025-003"
            amount = 129.99
            currency = "PLN"
            issueDate = Format-Date -DaysAgo 25
            dueDate = Format-Date -DaysAgo -10
            items = @(
                @{
                    description = "Internet 500/50 - Monthly subscription"
                    quantity = 1
                    price = 129.99
                }
            )
            customer = $createdIds.customers[3]
            subscription = $createdIds.subscriptions[2]
        },
        @{
            invoiceNumber = "INV-2025-004"
            amount = 199.99
            currency = "PLN"
            issueDate = Format-Date -DaysAgo 60
            dueDate = Format-Date -DaysAgo 30
            items = @(
                @{
                    description = "Internet 1000/100 - Monthly subscription"
                    quantity = 2
                    price = 199.99
                }
            )
            notes = "Overdue invoice"
            customer = $createdIds.customers[4]
            subscription = $createdIds.subscriptions[3]
        }
    )
    
    foreach ($invoiceData in $invoices) {
        try {
            $response = Invoke-ApiRequest -Method "POST" -Endpoint "/invoices" -Data $invoiceData
            $createdIds.invoices += $response.data.id
            Write-Host "   ✅ Created invoice: $($invoiceData.invoiceNumber) (ID: $($response.data.id))" -ForegroundColor Green
        }
        catch {
            Write-Host "   ⚠️  Error creating invoice $($invoiceData.invoiceNumber): $_" -ForegroundColor Yellow
        }
    }
    
    # ============================================
    # 6. CREATE SUPPORT TICKETS
    # ============================================
    Write-Host "`n🎫 Creating support tickets..." -ForegroundColor Yellow
    
    $supportTickets = @(
        @{
            ticketNumber = "TICKET-001"
            subject = "Internet connection problems"
            description = "Experiencing slow internet speeds and frequent disconnections. Need assistance."
            priority = "high"
            customer = $createdIds.customers[0]
        },
        @{
            ticketNumber = "TICKET-002"
            subject = "Router configuration help"
            description = "Need help configuring port forwarding on my router."
            priority = "medium"
            customer = $createdIds.customers[1]
        },
        @{
            ticketNumber = "TICKET-003"
            subject = "Billing inquiry"
            description = "Question about my last invoice. Need clarification on charges."
            priority = "low"
            customer = $createdIds.customers[3]
        },
        @{
            ticketNumber = "TICKET-004"
            subject = "Service activation request"
            description = "Requesting activation of new subscription plan."
            priority = "medium"
            customer = if ($createdIds.customers.Count -gt 2) { $createdIds.customers[2] } else { $createdIds.customers[0] }
        }
    )
    
    foreach ($ticketData in $supportTickets) {
        try {
            $response = Invoke-ApiRequest -Method "POST" -Endpoint "/support-tickets" -Data $ticketData
            $createdIds.tickets += $response.data.id
            Write-Host "   ✅ Created support ticket: $($ticketData.ticketNumber) (ID: $($response.data.id))" -ForegroundColor Green
        }
        catch {
            Write-Host "   ⚠️  Error creating ticket $($ticketData.ticketNumber): $_" -ForegroundColor Yellow
        }
    }
    
    # ============================================
    # 7. CREATE REMOTE COMMANDS
    # ============================================
    Write-Host "`n⚙️  Creating remote commands..." -ForegroundColor Yellow
    
    $remoteCommands = @(
        @{
            commandName = "Check DHCP Leases"
            commandType = "api"
            description = "List all DHCP leases on MikroTik device"
            parameters = @{
                path = "/ip/dhcp-server/lease/print"
                params = @()
            }
            executionStatus = "pending"
            device = $createdIds.mikrotikDevices[0]
        },
        @{
            commandName = "Ping Test"
            commandType = "api"
            description = "Ping 8.8.8.8 from router"
            parameters = @{
                path = "/ping"
                params = @("=address=8.8.8.8", "=count=5")
            }
            executionStatus = "pending"
            device = $createdIds.mikrotikDevices[0]
        }
    )
    
    foreach ($commandData in $remoteCommands) {
        try {
            $response = Invoke-ApiRequest -Method "POST" -Endpoint "/remote-commands" -Data $commandData
            $createdIds.commands += $response.data.id
            Write-Host "   ✅ Created remote command: $($commandData.commandName) (ID: $($response.data.id))" -ForegroundColor Green
        }
        catch {
            Write-Host "   ⚠️  Error creating remote command: $_" -ForegroundColor Yellow
        }
    }
    
    # ============================================
    # SUMMARY
    # ============================================
    Write-Host "`n" + ("=" * 50) -ForegroundColor Cyan
    Write-Host "✅ Data seeding completed!" -ForegroundColor Green
    Write-Host ("=" * 50) -ForegroundColor Cyan
    Write-Host "`nSummary:" -ForegroundColor Yellow
    Write-Host "   📋 Customers: $($createdIds.customers.Count)" -ForegroundColor White
    Write-Host "   📡 MikroTik Devices: $($createdIds.mikrotikDevices.Count)" -ForegroundColor White
    Write-Host "   💳 Subscriptions: $($createdIds.subscriptions.Count)" -ForegroundColor White
    Write-Host "   📱 Devices: $($createdIds.devices.Count)" -ForegroundColor White
    Write-Host "   🧾 Invoices: $($createdIds.invoices.Count)" -ForegroundColor White
    Write-Host "   🎫 Support Tickets: $($createdIds.tickets.Count)" -ForegroundColor White
    Write-Host "   ⚙️  Remote Commands: $($createdIds.commands.Count)" -ForegroundColor White
    Write-Host "`n✨ All example data has been created!" -ForegroundColor Green
    Write-Host "`nYou can now:" -ForegroundColor Yellow
    $adminUrl = $ApiUrl -replace '/api$', '/admin'
    Write-Host "   - View data in Admin Panel: $adminUrl" -ForegroundColor Gray
    Write-Host "   - Test API endpoints: curl $ApiUrl/customers" -ForegroundColor Gray
    Write-Host "   - Use frontend application to view the data" -ForegroundColor Gray
    Write-Host ""
    
}
catch {
    Write-Host "`n❌ Error during seeding: $_" -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Red
    exit 1
}





