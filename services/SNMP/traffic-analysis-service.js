'use strict';

const snmp = require('net-snmp');
const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

/**
 * SNMP Traffic Analysis Service
 * Supports MikroTik RouterOS and DASAN devices
 */

// Common OIDs for interface statistics
const OIDS = {
  // Interface statistics (IF-MIB)
  ifNumber: '1.3.6.1.2.1.2.1.0',
  ifDescr: '1.3.6.1.2.1.2.2.1.2',
  ifInOctets: '1.3.6.1.2.1.2.2.1.10', // Bytes received
  ifOutOctets: '1.3.6.1.2.1.2.2.1.16', // Bytes sent
  ifInUcastPkts: '1.3.6.1.2.1.2.2.1.11', // Unicast packets in
  ifOutUcastPkts: '1.3.6.1.2.1.2.2.1.17', // Unicast packets out
  ifInErrors: '1.3.6.1.2.1.2.2.1.14',
  ifOutErrors: '1.3.6.1.2.1.2.2.1.20',
  ifSpeed: '1.3.6.1.2.1.2.2.1.5', // Interface speed (bps)
  ifAdminStatus: '1.3.6.1.2.1.2.2.1.7',
  ifOperStatus: '1.3.6.1.2.1.2.2.1.8',
  
  // MikroTik specific OIDs (using RouterOS MIB)
  mikrotikRxByte: '1.3.6.1.4.1.14988.1.1.1.1.1.1', // Interface RX bytes
  mikrotikTxByte: '1.3.6.1.4.1.14988.1.1.1.1.1.2', // Interface TX bytes
  mikrotikRxPacket: '1.3.6.1.4.1.14988.1.1.1.1.1.3',
  mikrotikTxPacket: '1.3.6.1.4.1.14988.1.1.1.1.1.4',
};

/**
 * Create SNMP session
 */
function createSNMPSession(host, community = 'public', version = snmp.Version2c, port = 161) {
  return snmp.createSession(host, community, {
    port: port,
    retries: 1,
    timeout: 5000,
    transport: 'udp4',
    trapPort: 162,
    idBitsSize: 32
  });
}

/**
 * SNMP get request (promisified)
 */
function snmpGet(session, oid) {
  return new Promise((resolve, reject) => {
    session.get([oid], (error, varbinds) => {
      if (error) {
        reject(error);
      } else {
        const varbind = varbinds[0];
        if (snmp.isVarbindError(varbind)) {
          reject(new Error(snmp.varbindError(varbind)));
        } else {
          resolve(varbind.value);
        }
      }
    });
  });
}

/**
 * SNMP walk request (promisified)
 */
function snmpWalk(session, oid) {
  return new Promise((resolve, reject) => {
    const results = [];
    const done = (error) => {
      if (error && error.message !== 'Request timed out') {
        reject(error);
      } else {
        resolve(results);
      }
    };

    session.subtree(oid, (varbind) => {
      if (snmp.isVarbindError(varbind)) {
        done(new Error(snmp.varbindError(varbind)));
        return false;
      }
      results.push({
        oid: varbind.oid.toString(),
        value: varbind.value,
        type: varbind.type
      });
    }, done);
  });
}

/**
 * Get interface statistics from device
 */
async function getInterfaceStats(deviceConfig, deviceType = 'generic') {
  const { host, community = 'public', port = 161, snmpVersion = '2c' } = deviceConfig;
  
  if (!host) {
    throw new Error('Device host is required');
  }

  const version = snmpVersion === '1' ? snmp.Version1 : snmp.Version2c;
  const session = createSNMPSession(host, community, version, port);

  try {
    let interfaces = [];

    if (deviceType === 'mikrotik') {
      // MikroTik specific implementation
      interfaces = await getMikroTikInterfaceStats(session, deviceConfig);
    } else {
      // Generic SNMP (works for DASAN and most SNMP devices)
      interfaces = await getGenericInterfaceStats(session, deviceConfig);
    }

    session.close();
    return interfaces;
  } catch (error) {
    session.close();
    throw error;
  }
}

/**
 * Get MikroTik interface statistics
 */
async function getMikroTikInterfaceStats(session, deviceConfig) {
  try {
    // Try MikroTik specific OIDs first
    const interfaces = [];
    
    // Get number of interfaces
    let ifCount = 0;
    try {
      ifCount = await snmpGet(session, OIDS.ifNumber);
    } catch (error) {
      // Fallback to generic method
      return getGenericInterfaceStats(session, deviceConfig);
    }

    // Get interface descriptions
    const ifDescrResults = await snmpWalk(session, OIDS.ifDescr);
    
    for (let i = 1; i <= ifCount && i <= ifDescrResults.length; i++) {
      const ifIndex = i;
      const ifDescrOid = `${OIDS.ifDescr}.${ifIndex}`;
      const ifDescr = ifDescrResults.find(r => r.oid === ifDescrOid);
      
      if (!ifDescr) continue;

      try {
        // Get statistics
        const [inOctets, outOctets, inPackets, outPackets, speed, adminStatus, operStatus] = await Promise.all([
          snmpGet(session, `${OIDS.ifInOctets}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifOutOctets}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifInUcastPkts}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifOutUcastPkts}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifSpeed}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifAdminStatus}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifOperStatus}.${ifIndex}`).catch(() => 0),
        ]);

        interfaces.push({
          index: ifIndex,
          name: ifDescr.value.toString(),
          rxBytes: Number(inOctets) || 0,
          txBytes: Number(outOctets) || 0,
          rxPackets: Number(inPackets) || 0,
          txPackets: Number(outPackets) || 0,
          speed: Number(speed) || 0, // bits per second
          adminStatus: Number(adminStatus) || 0, // 1=up, 2=down
          operStatus: Number(operStatus) || 0, // 1=up, 2=down, 3=testing
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error(`Error getting stats for interface ${ifIndex}:`, error.message);
      }
    }

    return interfaces;
  } catch (error) {
    throw new Error(`Failed to get MikroTik interface stats: ${error.message}`);
  }
}

/**
 * Get generic SNMP interface statistics (works for DASAN and most devices)
 */
async function getGenericInterfaceStats(session, deviceConfig) {
  try {
    const interfaces = [];
    
    // Get interface descriptions
    const ifDescrResults = await snmpWalk(session, OIDS.ifDescr);
    
    for (const ifDescrResult of ifDescrResults) {
      // Extract interface index from OID (last number)
      const oidParts = ifDescrResult.oid.split('.');
      const ifIndex = parseInt(oidParts[oidParts.length - 1]);
      
      if (isNaN(ifIndex)) continue;

      try {
        // Get statistics for this interface
        const [inOctets, outOctets, inPackets, outPackets, inErrors, outErrors, speed, adminStatus, operStatus] = await Promise.all([
          snmpGet(session, `${OIDS.ifInOctets}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifOutOctets}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifInUcastPkts}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifOutUcastPkts}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifInErrors}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifOutErrors}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifSpeed}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifAdminStatus}.${ifIndex}`).catch(() => 0),
          snmpGet(session, `${OIDS.ifOperStatus}.${ifIndex}`).catch(() => 0),
        ]);

        const ifName = ifDescrResult.value.toString();
        
        // Skip loopback interfaces
        if (ifName.toLowerCase().includes('loopback') || ifIndex === 1) {
          continue;
        }

        interfaces.push({
          index: ifIndex,
          name: ifName,
          rxBytes: Number(inOctets) || 0,
          txBytes: Number(outOctets) || 0,
          rxPackets: Number(inPackets) || 0,
          txPackets: Number(outPackets) || 0,
          rxErrors: Number(inErrors) || 0,
          txErrors: Number(outErrors) || 0,
          speed: Number(speed) || 0, // bits per second
          adminStatus: Number(adminStatus) || 0,
          operStatus: Number(operStatus) || 0,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error(`Error getting stats for interface ${ifIndex}:`, error.message);
      }
    }

    return interfaces;
  } catch (error) {
    throw new Error(`Failed to get interface stats: ${error.message}`);
  }
}

/**
 * Calculate traffic rate between two snapshots
 */
function calculateTrafficRate(snapshot1, snapshot2, timeDeltaSeconds) {
  if (!timeDeltaSeconds || timeDeltaSeconds <= 0) {
    return null;
  }

  const rxDelta = snapshot2.rxBytes - snapshot1.rxBytes;
  const txDelta = snapshot2.txBytes - snapshot1.rxBytes;

  return {
    rxBytesPerSecond: rxDelta / timeDeltaSeconds,
    txBytesPerSecond: txDelta / timeDeltaSeconds,
    rxMbps: (rxDelta * 8) / (timeDeltaSeconds * 1000000),
    txMbps: (txDelta * 8) / (timeDeltaSeconds * 1000000),
    rxPacketsPerSecond: (snapshot2.rxPackets - snapshot1.rxPackets) / timeDeltaSeconds,
    txPacketsPerSecond: (snapshot2.txPackets - snapshot1.txPackets) / timeDeltaSeconds,
    utilization: snapshot1.speed > 0 
      ? ((rxDelta + txDelta) * 8) / (timeDeltaSeconds * snapshot1.speed) * 100 
      : 0
  };
}

/**
 * Analyze traffic for device
 */
async function analyzeTraffic(deviceConfig, deviceType, durationSeconds = 10) {
  try {
    // Take first snapshot
    const snapshot1 = await getInterfaceStats(deviceConfig, deviceType);
    
    // Wait for duration
    await new Promise(resolve => setTimeout(resolve, durationSeconds * 1000));
    
    // Take second snapshot
    const snapshot2 = await getInterfaceStats(deviceConfig, deviceType);
    
    // Calculate rates for each interface
    const analysis = snapshot1.map(if1 => {
      const if2 = snapshot2.find(i => i.index === if1.index);
      if (!if2) return null;

      const rate = calculateTrafficRate(if1, if2, durationSeconds);
      if (!rate) return null;

      return {
        interface: if1.name,
        index: if1.index,
        ...rate,
        speed: if1.speed,
        adminStatus: if2.adminStatus,
        operStatus: if2.operStatus,
        totalRxBytes: if2.rxBytes,
        totalTxBytes: if2.txBytes,
        timestamp: if2.timestamp
      };
    }).filter(item => item !== null);

    return {
      device: deviceConfig.host,
      deviceType,
      duration: durationSeconds,
      interfaces: analysis,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    throw new Error(`Traffic analysis failed: ${error.message}`);
  }
}

module.exports = {
  getInterfaceStats,
  analyzeTraffic,
  getMikroTikInterfaceStats,
  getGenericInterfaceStats,
  calculateTrafficRate
};








