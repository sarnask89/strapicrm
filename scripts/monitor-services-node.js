#!/usr/bin/env node

/**
 * Service Monitoring Script for Agent Collaboration
 * Checks Strapi backend and frontend status every 20 seconds
 * Reports saved to /tmp/agent-monitor-report.json
 */

const http = require('http');
const https = require('https');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPORT_FILE = '/tmp/agent-monitor-report.json';
const LOG_FILE = '/tmp/agent-monitor.log';
const BACKEND_URL = 'http://localhost:1337';
const FRONTEND_URL = 'http://localhost:5173';
const INTERVAL_SECONDS = 20;

console.log('🔍 Starting Service Monitor for Agent Collaboration');
console.log(`📊 Reports will be saved to: ${REPORT_FILE}`);
console.log(`📝 Logs will be saved to: ${LOG_FILE}`);
console.log(`⏱️  Check interval: ${INTERVAL_SECONDS} seconds`);
console.log('');

// Function to make HTTP request
function checkHttpService(name, url, endpoint = '/') {
  return new Promise((resolve) => {
    const fullUrl = `${url}${endpoint}`;
    const parsedUrl = new URL(fullUrl);
    const httpModule = parsedUrl.protocol === 'https:' ? https : http;
    const startTime = Date.now();

    const req = httpModule.request({
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      timeout: 5000
    }, (res) => {
      const responseTime = Date.now() - startTime;
      const timestamp = new Date().toISOString();
      
      resolve({
        name,
        status: (res.statusCode === 200 || res.statusCode === 204) ? 'UP' : 'DOWN',
        http_code: res.statusCode,
        url: fullUrl,
        response_time_ms: responseTime,
        timestamp
      });
    });

    req.on('error', (error) => {
      const timestamp = new Date().toISOString();
      resolve({
        name,
        status: 'DOWN',
        http_code: 0,
        url: fullUrl,
        error: error.message,
        timestamp
      });
    });

    req.on('timeout', () => {
      req.destroy();
      const timestamp = new Date().toISOString();
      resolve({
        name,
        status: 'DOWN',
        http_code: 0,
        url: fullUrl,
        error: 'Timeout',
        timestamp
      });
    });

    req.end();
  });
}

// Function to check process
function checkProcess(processName) {
  return new Promise((resolve) => {
    exec(`pgrep -f "${processName}"`, (error, stdout) => {
      const pids = stdout.trim().split('\n').filter(p => p).map(p => parseInt(p));
      const timestamp = new Date().toISOString();

      if (pids.length > 0) {
        const pid = pids[0];
        exec(`ps -p ${pid} -o %cpu=,%mem=`, (err, output) => {
          if (!err && output) {
            const [cpu, mem] = output.trim().split(',').map(v => v.trim());
            resolve({
              name: processName,
              status: 'RUNNING',
              pid,
              cpu: cpu || '0',
              mem: mem || '0',
              timestamp
            });
          } else {
            resolve({
              name: processName,
              status: 'RUNNING',
              pid,
              timestamp
            });
          }
        });
      } else {
        resolve({
          name: processName,
          status: 'NOT_RUNNING',
          timestamp
        });
      }
    });
  });
}

// Function to check API endpoint
async function checkApiEndpoint() {
  try {
    const result = await checkHttpService('mikrotik-devices API', BACKEND_URL, '/api/mikrotik-devices');
    return {
      url: `${BACKEND_URL}/api/mikrotik-devices`,
      http_code: result.http_code,
      working: result.http_code === 200 || result.http_code === 404, // 404 means endpoint exists
      status: result.status,
      timestamp: result.timestamp
    };
  } catch (error) {
    return {
      url: `${BACKEND_URL}/api/mikrotik-devices`,
      http_code: 0,
      working: false,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

// Function to generate report
async function generateReport() {
  const timestamp = new Date().toISOString();

  try {
    // Check all services in parallel
    const [backendHttp, backendProcess, frontendHttp, frontendProcess, apiStatus] = await Promise.all([
      checkHttpService('Strapi Backend', BACKEND_URL, '/_health'),
      checkProcess('strapi develop'),
      checkHttpService('Strapi Frontend', FRONTEND_URL, '/'),
      checkProcess('vite'),
      checkApiEndpoint()
    ]);

    const report = {
      timestamp,
      monitor: {
        agent: 'Auto (Cursor AI)',
        interval_seconds: INTERVAL_SECONDS,
        report_file: REPORT_FILE
      },
      services: {
        backend: {
          http: backendHttp,
          process: backendProcess
        },
        frontend: {
          http: frontendHttp,
          process: frontendProcess
        }
      },
      api: {
        'mikrotik-devices_endpoint': apiStatus
      },
      summary: {
        backend_up: backendHttp.status === 'UP',
        frontend_up: frontendHttp.status === 'UP',
        backend_process_running: backendProcess.status === 'RUNNING',
        frontend_process_running: frontendProcess.status === 'RUNNING',
        all_services_up: backendHttp.status === 'UP' && frontendHttp.status === 'UP',
        api_working: apiStatus.working
      }
    };

    // Write report to file
    fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2));

    // Log to file
    const logEntry = `[${timestamp}] Report generated - Backend: ${backendHttp.status}, Frontend: ${frontendHttp.status}, API: ${apiStatus.http_code}\n`;
    fs.appendFileSync(LOG_FILE, logEntry);

    // Print summary
    console.log(`📊 Status Report (${new Date().toLocaleTimeString()}):`);
    console.log(`   Backend:  ${backendHttp.status} (HTTP ${backendHttp.http_code}) ${backendProcess.status === 'RUNNING' ? `[PID: ${backendProcess.pid}]` : '[NOT RUNNING]'}`);
    console.log(`   Frontend: ${frontendHttp.status} (HTTP ${frontendHttp.http_code}) ${frontendProcess.status === 'RUNNING' ? `[PID: ${frontendProcess.pid}]` : '[NOT RUNNING]'}`);
    console.log(`   API:      HTTP ${apiStatus.http_code} ${apiStatus.working ? '✅' : '❌'}`);
    console.log('');

    return report;
  } catch (error) {
    const errorReport = {
      timestamp,
      error: error.message,
      stack: error.stack
    };
    fs.writeFileSync(REPORT_FILE, JSON.stringify(errorReport, null, 2));
    console.error(`❌ Error generating report: ${error.message}`);
    return null;
  }
}

// Main monitoring loop
console.log('🔄 Starting monitoring loop...');
console.log('Press Ctrl+C to stop');
console.log('');

// Generate initial report
generateReport();

// Set up interval
const interval = setInterval(() => {
  generateReport();
}, INTERVAL_SECONDS * 1000);

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Stopping monitor...');
  clearInterval(interval);
  const finalReport = {
    timestamp: new Date().toISOString(),
    status: 'MONITOR_STOPPED',
    message: 'Monitoring stopped by user'
  };
  fs.writeFileSync(REPORT_FILE, JSON.stringify(finalReport, null, 2));
  console.log('✅ Monitor stopped. Final report saved.');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Stopping monitor...');
  clearInterval(interval);
  process.exit(0);
});





