# PowerShell script to execute deployment step-by-step on VM
# Usage: .\EXECUTE_DEPLOYMENT.ps1

param(
    [string]$VMUser = "sarnask8",
    [string]$VMIP = "10.0.222.219",
    [string]$VMPath = "~/strapi-crm"
)

Write-Host "Executing deployment on VM step-by-step" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Make scripts executable
Write-Host "Step 1: Making scripts executable..." -ForegroundColor Yellow
ssh ${VMUser}@${VMIP} "cd ${VMPath} && chmod +x VM_ONE_COMMAND.sh VM_DEPLOY.sh"
Write-Host "Done" -ForegroundColor Green
Write-Host ""

# Step 2: Check Node.js
Write-Host "Step 2: Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = ssh ${VMUser}@${VMIP} "node --version 2>&1"
Write-Host "Node.js: $nodeVersion" -ForegroundColor Green
Write-Host ""

# Step 3: Install dependencies (if needed)
Write-Host "Step 3: Installing dependencies..." -ForegroundColor Yellow
ssh ${VMUser}@${VMIP} "cd ${VMPath} && npm install"
Write-Host "Done" -ForegroundColor Green
Write-Host ""

# Step 4: Build project
Write-Host "Step 4: Building project..." -ForegroundColor Yellow
ssh ${VMUser}@${VMIP} "cd ${VMPath} && npm run build"
Write-Host "Done" -ForegroundColor Green
Write-Host ""

# Step 5: Check PM2
Write-Host "Step 5: Checking PM2..." -ForegroundColor Yellow
$pm2Check = ssh ${VMUser}@${VMIP} "command -v pm2 2>&1"
if ($pm2Check -match "pm2") {
    Write-Host "PM2 is installed" -ForegroundColor Green
} else {
    Write-Host "Installing PM2..." -ForegroundColor Yellow
    ssh ${VMUser}@${VMIP} "sudo npm install -g pm2"
}
Write-Host ""

# Step 6: Start/restart with PM2
Write-Host "Step 6: Starting application with PM2..." -ForegroundColor Yellow
ssh ${VMUser}@${VMIP} "cd ${VMPath} && NODE_ENV=production pm2 start npm --name strapi-crm -- start || pm2 restart strapi-crm"
ssh ${VMUser}@${VMIP} "pm2 save"
Write-Host "Done" -ForegroundColor Green
Write-Host ""

# Step 7: Check status
Write-Host "Step 7: Checking application status..." -ForegroundColor Yellow
ssh ${VMUser}@${VMIP} "pm2 status"
Write-Host ""

Write-Host "Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Access:" -ForegroundColor Cyan
Write-Host "  Admin Panel: http://${VMIP}:1337/admin" -ForegroundColor White
Write-Host "  API: http://${VMIP}:1337/api" -ForegroundColor White
Write-Host ""

