#!/usr/bin/env node

/**
 * Agent Collaboration Monitor
 * 
 * Main monitoring script that:
 * 1. Ensures monitor-services-node.js is running
 * 2. Reads reports every 20 seconds
 * 3. Updates status files for second agent
 * 4. Logs changes and alerts
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

const REPORT_FILE = '/tmp/agent-monitor-report.json';
const STATUS_FILE = '/tmp/agent-status.txt';
const COLLABORATION_LOG = '/tmp/agent-collaboration.log';
const MONITOR_SCRIPT = path.join(__dirname, 'monitor-services-node.js');
const CHECK_INTERVAL = 20000; // 20 seconds

let lastReport = null;
let monitorPid = null;

// Ensure monitor is running
async function ensureMonitorRunning() {
  try {
    const { stdout } = await execAsync("pgrep -f 'monitor-services-node'");
    const pids = stdout.trim().split('\n').filter(p => p);
    
    if (pids.length > 0) {
      monitorPid = parseInt(pids[0]);
      log(`✅ Monitor already running (PID: ${monitorPid})`);
      return true;
    }
  } catch (error) {
    // No process found, start it
  }

  // Start monitor
  try {
    log('🔄 Starting monitor service...');
    const { stdout, stderr } = await execAsync(
      `cd ${path.dirname(MONITOR_SCRIPT)} && source ~/.nvm/nvm.sh && nvm use 20 && nohup node ${path.basename(MONITOR_SCRIPT)} > /tmp/agent-monitor.log 2>&1 &`
    );
    
    await new Promise(resolve => setTimeout(resolve, 3000)); // Wait for startup
    
    const { stdout: pidCheck } = await execAsync("pgrep -f 'monitor-services-node'");
    const pids = pidCheck.trim().split('\n').filter(p => p);
    
    if (pids.length > 0) {
      monitorPid = parseInt(pids[0]);
      log(`✅ Monitor started (PID: ${monitorPid})`);
      return true;
    } else {
      log(`❌ Failed to start monitor`);
      return false;
    }
  } catch (error) {
    log(`❌ Error starting monitor: ${error.message}`);
    return false;
  }
}

// Read and parse report
function readReport() {
  try {
    if (!fs.existsSync(REPORT_FILE)) {
      return null;
    }
    
    const content = fs.readFileSync(REPORT_FILE, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    log(`⚠️  Error reading report: ${error.message}`);
    return null;
  }
}

// Generate status report
function generateStatusReport(report) {
  if (!report) {
    return `❌ No report available\n`;
  }

  const backend = report.services?.backend;
  const frontend = report.services?.frontend;
  const api = report.api?.['mikrotik-devices_endpoint'];
  const summary = report.summary;

  let status = `═══════════════════════════════════════════════════════════════\n`;
  status += `  AGENT STATUS REPORT - Strapi Services\n`;
  status += `═══════════════════════════════════════════════════════════════\n`;
  status += `Generated: ${new Date().toLocaleString()}\n`;
  status += `Report Time: ${report.timestamp}\n`;
  status += `Monitor PID: ${monitorPid || 'N/A'}\n\n`;
  
  status += `SERVICES STATUS:\n`;
  status += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  
  status += `Backend (Strapi):\n`;
  status += `  HTTP Status:    ${backend?.http?.status || 'UNKNOWN'} (HTTP ${backend?.http?.http_code || 'N/A'})\n`;
  status += `  Process:        ${backend?.process?.status || 'UNKNOWN'}`;
  if (backend?.process?.pid) {
    status += ` (PID: ${backend.process.pid})`;
  }
  status += `\n`;
  status += `  URL:            http://localhost:1337\n\n`;
  
  status += `Frontend (Vite):\n`;
  status += `  HTTP Status:    ${frontend?.http?.status || 'UNKNOWN'} (HTTP ${frontend?.http?.http_code || 'N/A'})\n`;
  status += `  Process:        ${frontend?.process?.status || 'UNKNOWN'}`;
  if (frontend?.process?.pid) {
    status += ` (PID: ${frontend.process.pid})`;
  }
  status += `\n`;
  status += `  URL:            http://localhost:5173\n\n`;
  
  status += `API Endpoint:\n`;
  status += `  mikrotik-devices: HTTP ${api?.http_code || 'N/A'} ${api?.working ? '✅' : '❌'}\n\n`;
  
  status += `OVERALL STATUS:\n`;
  status += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  status += `All Services: ${summary?.all_services_up ? '✅ UP' : '❌ DOWN'}\n`;
  status += `Backend Process: ${summary?.backend_process_running ? '✅ RUNNING' : '❌ NOT RUNNING'}\n`;
  status += `Frontend Process: ${summary?.frontend_process_running ? '✅ RUNNING' : '❌ NOT RUNNING'}\n`;
  status += `API Working: ${summary?.api_working ? '✅ YES' : '❌ NO'}\n\n`;
  
  status += `═══════════════════════════════════════════════════════════════\n`;
  status += `Full JSON report: ${REPORT_FILE}\n`;
  status += `This status file: ${STATUS_FILE}\n`;
  status += `Collaboration log: ${COLLABORATION_LOG}\n`;
  status += `═══════════════════════════════════════════════════════════════\n`;

  return status;
}

// Detect changes
function detectChanges(newReport, oldReport) {
  if (!oldReport) return [];

  const changes = [];

  // Backend changes
  if (newReport.services?.backend?.http?.status !== oldReport.services?.backend?.http?.status) {
    changes.push({
      type: 'backend_status',
      old: oldReport.services?.backend?.http?.status,
      new: newReport.services?.backend?.http?.status
    });
  }

  // Frontend changes
  if (newReport.services?.frontend?.http?.status !== oldReport.services?.frontend?.http?.status) {
    changes.push({
      type: 'frontend_status',
      old: oldReport.services?.frontend?.http?.status,
      new: newReport.services?.frontend?.http?.status
    });
  }

  // API changes
  if (newReport.api?.['mikrotik-devices_endpoint']?.http_code !== oldReport.api?.['mikrotik-devices_endpoint']?.http_code) {
    changes.push({
      type: 'api_status',
      old: oldReport.api?.['mikrotik-devices_endpoint']?.http_code,
      new: newReport.api?.['mikrotik-devices_endpoint']?.http_code
    });
  }

  return changes;
}

// Log function
function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  console.log(message);
  fs.appendFileSync(COLLABORATION_LOG, logMessage);
}

// Main check function
async function performCheck() {
  const report = readReport();
  
  if (!report) {
    log('⚠️  No report available - monitor may not be running');
    await ensureMonitorRunning();
    return;
  }

  // Detect changes
  const changes = detectChanges(report, lastReport);
  
  if (changes.length > 0) {
    log(`🔄 Changes detected: ${changes.map(c => `${c.type}: ${c.old} → ${c.new}`).join(', ')}`);
  }

  // Generate status report
  const statusReport = generateStatusReport(report);
  fs.writeFileSync(STATUS_FILE, statusReport);

  // Update last report
  lastReport = report;

  // Print summary
  const summary = report.summary;
  if (summary) {
    const status = summary.all_services_up ? '✅' : '❌';
    log(`${status} Check complete - Backend: ${summary.backend_up ? 'UP' : 'DOWN'}, Frontend: ${summary.frontend_up ? 'UP' : 'DOWN'}, API: ${summary.api_working ? 'OK' : 'FAIL'}`);
  }
}

// Main loop
async function main() {
  log('🚀 Starting Agent Collaboration Monitor');
  log(`📊 Report file: ${REPORT_FILE}`);
  log(`📝 Status file: ${STATUS_FILE}`);
  log(`⏱️  Check interval: ${CHECK_INTERVAL / 1000} seconds`);
  log('');

  // Ensure monitor is running
  await ensureMonitorRunning();

  // Initial check
  await performCheck();

  // Set up interval
  const interval = setInterval(async () => {
    await performCheck();
  }, CHECK_INTERVAL);

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    log('\n🛑 Stopping collaboration monitor...');
    clearInterval(interval);
    const finalStatus = `Monitor stopped at ${new Date().toISOString()}\n`;
    fs.appendFileSync(STATUS_FILE, finalStatus);
    log('✅ Monitor stopped');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    log('\n🛑 Stopping collaboration monitor...');
    clearInterval(interval);
    process.exit(0);
  });
}

// Start
main().catch(error => {
  log(`❌ Fatal error: ${error.message}`);
  log(error.stack);
  process.exit(1);
});





