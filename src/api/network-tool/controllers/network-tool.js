'use strict';

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const util = require('util');
const dns = require('dns').promises;

/**
 * Network Diagnostics Controller
 */
module.exports = {
  /**
   * General ping tool (not device-specific)
   */
  async ping(ctx) {
    const { target, count = 4, timeout = 5 } = ctx.request.body;

    if (!target) {
      return ctx.badRequest('Target IP or hostname is required');
    }

    try {
      const pingCommand = process.platform === 'win32' 
        ? `ping -n ${count} -w ${timeout * 1000} ${target}`
        : `ping -c ${count} -W ${timeout} ${target}`;

      const { stdout, stderr } = await execAsync(pingCommand, { timeout: (timeout + 5) * 1000 });
      
      return {
        data: {
          target,
          count,
          result: stdout,
          success: !stderr || stderr.length === 0,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Ping failed: ${error.message}`);
    }
  },

  /**
   * Traceroute tool
   */
  async traceroute(ctx) {
    const { target, maxHops = 30 } = ctx.request.body;

    if (!target) {
      return ctx.badRequest('Target IP or hostname is required');
    }

    try {
      const tracerouteCommand = process.platform === 'win32'
        ? `tracert -h ${maxHops} ${target}`
        : `traceroute -m ${maxHops} ${target}`;

      const { stdout, stderr } = await execAsync(tracerouteCommand, { timeout: 60000 });
      
      return {
        data: {
          target,
          maxHops,
          result: stdout,
          success: !stderr || stderr.length === 0,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Traceroute failed: ${error.message}`);
    }
  },

  /**
   * DNS lookup
   */
  async dnsLookup(ctx) {
    const { hostname, type = 'A' } = ctx.request.body;

    if (!hostname) {
      return ctx.badRequest('Hostname is required');
    }

    try {
      const addresses = await dns.resolve(hostname, type);
      
      return {
        data: {
          hostname,
          type,
          addresses: Array.isArray(addresses) ? addresses : [addresses],
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`DNS lookup failed: ${error.message}`);
    }
  },

  /**
   * Port scanner (basic implementation)
   */
  async portScan(ctx) {
    const { host, ports, timeout = 2000 } = ctx.request.body;

    if (!host) {
      return ctx.badRequest('Host IP is required');
    }

    // Validate ports
    let portList = [];
    if (typeof ports === 'string') {
      // Support ranges like "80,443,8080-8090"
      ports.split(',').forEach(part => {
        if (part.includes('-')) {
          const [start, end] = part.split('-').map(Number);
          for (let p = start; p <= end; p++) {
            portList.push(p);
          }
        } else {
          portList.push(Number(part));
        }
      });
    } else if (Array.isArray(ports)) {
      portList = ports;
    } else {
      return ctx.badRequest('Ports must be a string or array');
    }

    // Limit port scanning to prevent abuse
    if (portList.length > 100) {
      return ctx.badRequest('Maximum 100 ports allowed per scan');
    }

    try {
      const net = require('net');
      const results = await Promise.all(
        portList.map(port => 
          new Promise((resolve) => {
            const socket = new net.Socket();
            socket.setTimeout(timeout);
            
            socket.on('connect', () => {
              socket.destroy();
              resolve({ port, status: 'open' });
            });
            
            socket.on('timeout', () => {
              socket.destroy();
              resolve({ port, status: 'filtered' });
            });
            
            socket.on('error', () => {
              resolve({ port, status: 'closed' });
            });
            
            socket.connect(port, host);
          })
        )
      );

      return {
        data: {
          host,
          ports: results,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      return ctx.badRequest(`Port scan failed: ${error.message}`);
    }
  },

  /**
   * Speed test simulation (requires external service or measurement)
   */
  async speedTest(ctx) {
    const { target } = ctx.request.body;

    // This is a placeholder - real implementation would use a speed test service
    // or measure actual network throughput
    return {
      data: {
        message: 'Speed test requires external service integration',
        target: target || 'default',
        timestamp: new Date().toISOString()
      }
    };
  }
};




