'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::device.device', ({ strapi }) => ({
  async checkStatus(ctx) {
    const { id } = ctx.params;
    
    const device = await strapi.entityService.findOne('api::device.device', id, {
      populate: ['subscription', 'mikrotikDevice']
    });

    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    // Jeśli urządzenie jest powiązane z MikroTik, użyj sprawdzania przez MikroTik API
    if (device.mikrotikDevice) {
      const mikrotikServices = require('../../mikrotik-device/services/mikrotik-services');
      const macAddress = device.macAddress;
      const ipAddress = device.ipAddress;

      const results = {
        timestamp: new Date().toISOString(),
        macAddress,
        ipAddress,
        dhcpLease: null,
        bridgeHost: null,
        arpPing: null,
        status: 'unknown',
        lastChecked: new Date().toISOString()
      };

      try {
        // 1. Check DHCP Lease
        if (macAddress) {
          try {
            const leaseResult = await mikrotikServices.listDHCPLeases(device.mikrotikDevice);
            if (leaseResult && Array.isArray(leaseResult)) {
              const lease = leaseResult.find(l => {
                const leaseMac = l['mac-address'] || l['active-mac-address'] || l.macAddress;
                return leaseMac && leaseMac.toLowerCase() === macAddress.toLowerCase();
              });
              if (lease) {
                results.dhcpLease = lease;
                // MikroTik status: 'bound' = active, 'disabled' = inactive
                results.status = (lease.status === 'bound' || lease['status'] === 'bound') ? 'active' : 'inactive';
              } else {
                results.dhcpLease = { status: 'not found' };
              }
            }
          } catch (err) {
            results.dhcpLease = { status: 'error', error: err.message };
          }
        }

        // 2. Check Bridge Host
        if (macAddress) {
          try {
            const bridgeResult = await mikrotikServices.listBridgeHosts(device.mikrotikDevice);
            if (bridgeResult && Array.isArray(bridgeResult)) {
              const host = bridgeResult.find(h => {
                const hostMac = h['mac-address'] || h.macAddress;
                return hostMac && hostMac.toLowerCase() === macAddress.toLowerCase();
              });
              if (host) {
                results.bridgeHost = host;
                if (results.status === 'unknown') {
                  results.status = 'active';
                }
              } else {
                results.bridgeHost = { status: 'not found' };
              }
            }
          } catch (err) {
            results.bridgeHost = { status: 'error', error: err.message };
          }
        }

        // 3. Run ARP Ping if we have MAC or IP
        let iface = (results.bridgeHost && results.bridgeHost['interface']) || (results.dhcpLease && results.dhcpLease['server']) || 'bridge';
        if (macAddress) {
          const pingResult = await mikrotikServices.arpPing(device.mikrotikDevice, macAddress, {
            interface: iface,
            count: 3
          });
          results.arpPing = pingResult;
          if (pingResult && pingResult.length > 0) {
            results.status = 'active';
          }
        } else if (ipAddress) {
          const pingResult = await mikrotikServices.arpPing(device.mikrotikDevice, ipAddress, {
            interface: iface,
            count: 3
          });
          results.arpPing = pingResult;
          if (pingResult && pingResult.length > 0) {
            results.status = 'active';
          }
        }

        // Update device status in database
        await strapi.entityService.update('api::device.device', id, {
          data: {
            status: results.status,
            lastSeen: results.lastChecked
          }
        });

        return { data: results };
      } catch (error) {
        return ctx.internalServerError(`Błąd podczas sprawdzania statusu przez MikroTik: ${error.message}`);
      }
    }

    // Fallback: użyj standardowego monitoring service jeśli nie ma MikroTik
    const monitoringService = require('../services/monitoring-service');
    const result = await monitoringService.checkDeviceStatus(device, {});

    await strapi.entityService.update('api::device.device', id, {
      data: {
        status: result.status,
        lastSeen: result.lastChecked
      }
    });

    return { data: result };
  },

  async monitorBandwidth(ctx) {
    const { id } = ctx.params;
    
    const device = await strapi.entityService.findOne('api::device.device', id, {
      populate: ['subscription', 'mikrotikDevice']
    });

    if (!device || !device.subscription) {
      return ctx.badRequest('Urządzenie musi mieć aktywną subskrypcję');
    }

    const monitoringService = require('../services/monitoring-service');
    const deviceConfig = device.mikrotikDevice ? {
      host: device.mikrotikDevice.ipAddress,
      username: device.mikrotikDevice.username,
      password: device.mikrotikDevice.password,
      port: device.mikrotikDevice.apiPort || 8728
    } : {};

    const result = await monitoringService.monitorBandwidth(device, device.subscription, deviceConfig);

    return { data: result };
  },

  async serviceHealth(ctx) {
    const { id } = ctx.params;
    
    const device = await strapi.entityService.findOne('api::device.device', id, {
      populate: ['customer', 'subscription']
    });

    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    const monitoringService = require('../services/monitoring-service');
    const result = await monitoringService.checkServiceHealth(
      device.customer,
      device.subscription,
      device
    );

    return { data: result };
  },

  async mikrotikCheck(ctx) {
    const { id } = ctx.params;
    
    const device = await strapi.entityService.findOne('api::device.device', id, {
      populate: ['mikrotikDevice']
    });

    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    if (!device.mikrotikDevice) {
      return ctx.badRequest('Urządzenie nie jest powiązane z routerem MikroTik');
    }

    const mikrotikServices = require('../../mikrotik-device/services/mikrotik-services');
    const macAddress = device.macAddress;
    const ipAddress = device.ipAddress;

    if (!macAddress && !ipAddress) {
      return ctx.badRequest('Urządzenie musi mieć przypisany adres MAC lub IP');
    }

    const results = {
      timestamp: new Date().toISOString(),
      macAddress,
      ipAddress,
      dhcpLease: null,
      bridgeHost: null,
      arpPing: null
    };

    try {
      // 1. Check DHCP Lease
      if (macAddress) {
        try {
          const leaseResult = await mikrotikServices.listDHCPLeases(device.mikrotikDevice);
          if (leaseResult && Array.isArray(leaseResult)) {
            const lease = leaseResult.find(l => {
              const leaseMac = l['mac-address'] || l['active-mac-address'] || l.macAddress;
              return leaseMac && leaseMac.toLowerCase() === macAddress.toLowerCase();
            });
            if (lease) {
              results.dhcpLease = lease;
            } else {
              results.dhcpLease = { status: 'not found' };
            }
          }
        } catch (err) {
          results.dhcpLease = { status: 'error', error: err.message };
        }
      }

      // 2. Check Bridge Host
      if (macAddress) {
        try {
          const bridgeResult = await mikrotikServices.listBridgeHosts(device.mikrotikDevice);
          if (bridgeResult && Array.isArray(bridgeResult)) {
            const host = bridgeResult.find(h => {
              const hostMac = h['mac-address'] || h.macAddress;
              return hostMac && hostMac.toLowerCase() === macAddress.toLowerCase();
            });
            if (host) {
              results.bridgeHost = host;
            } else {
              results.bridgeHost = { status: 'not found' };
            }
          }
        } catch (err) {
          results.bridgeHost = { status: 'error', error: err.message };
        }
      }

      // 3. Run ARP Ping if we have MAC or IP
      let iface = (results.bridgeHost && results.bridgeHost['interface']) || (results.dhcpLease && results.dhcpLease['server']) || 'bridge';
      if (macAddress) {
        try {
          const pingResult = await mikrotikServices.arpPing(device.mikrotikDevice, macAddress, {
            interface: iface,
            count: 3
          });
          results.arpPing = pingResult;
        } catch (err) {
          results.arpPing = { status: 'error', error: err.message };
        }
      } else if (ipAddress) {
        try {
          const pingResult = await mikrotikServices.arpPing(device.mikrotikDevice, ipAddress, {
            interface: iface,
            count: 3
          });
          results.arpPing = pingResult;
        } catch (err) {
          results.arpPing = { status: 'error', error: err.message };
        }
      }

      return { data: results };
    } catch (error) {
      return ctx.internalServerError(`Błąd podczas sprawdzania MikroTik: ${error.message}`);
    }
  }
}));

