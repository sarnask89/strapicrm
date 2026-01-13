'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::mikrotik-device.mikrotik-device', ({ strapi }) => ({
  async listBridgeHosts(ctx) {
    const { id } = ctx.params;
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    const mikrotikServices = require('../services/mikrotik-services');
    const result = await mikrotikServices.listBridgeHosts(device);
    
    return { data: result };
  },

  async listDHCPLeases(ctx) {
    const { id } = ctx.params;
    const { status, server } = ctx.query;
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    const mikrotikServices = require('../services/mikrotik-services');
    const result = await mikrotikServices.listDHCPLeases(device, { status, server });
    
    return { data: result };
  },

  async executeDHCPLeasePrint(ctx) {
    const { id } = ctx.params;
    const { status, server } = ctx.query;
    
    // Sprawdź urządzenie - użyj preview aby znaleźć zarówno draft jak i published
    let device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id, {
      publicationState: 'preview'
    });
    
    // Jeśli nie znaleziono w preview, spróbuj bez publicationState
    if (!device) {
      device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id);
    }
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    // Sprawdź czy urządzenie jest typu x86 (jeśli pole platform istnieje)
    if (device.platform && device.platform !== 'x86') {
      return ctx.badRequest({
        success: false,
        error: `Funkcja dostępna tylko dla urządzeń x86. Urządzenie ma platformę: ${device.platform}`,
        device: {
          id: device.id,
          deviceName: device.deviceName,
          ipAddress: device.ipAddress,
          platform: device.platform,
        },
        timestamp: new Date().toISOString(),
      });
    }

    try {
      // Użyj serwisu dhcp-leases-service dla lepszego przetwarzania danych
      const mikrotikServices = require('../services/mikrotik-services');
      const result = await mikrotikServices.listDHCPLeases(device, { status, server });
      
      return {
        data: {
          success: result.success,
          device: {
            id: device.id,
            deviceName: device.deviceName,
            ipAddress: device.ipAddress,
            platform: device.platform || 'unknown',
          },
          command: '/ip/dhcp-server/lease/print',
          filters: {
            status: status || 'all',
            server: server || 'all',
          },
          ...result,
          timestamp: new Date().toISOString(),
        }
      };
    } catch (error) {
      return ctx.badRequest({
        success: false,
        error: error.message,
        device: {
          id: device.id,
          deviceName: device.deviceName,
          ipAddress: device.ipAddress,
          platform: device.platform || 'unknown',
        },
        command: '/ip/dhcp-server/lease/print',
        timestamp: new Date().toISOString(),
      });
    }
  },

  async ping(ctx) {
    const { id } = ctx.params;
    const { target, count, interval, size } = ctx.request.body;
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    const mikrotikServices = require('../services/mikrotik-services');
    const result = await mikrotikServices.ping(device, target, { count, interval, size });
    
    return { data: result };
  },

  async arpPing(ctx) {
    const { id } = ctx.params;
    const { target, interface: iface, count } = ctx.request.body;
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    const mikrotikServices = require('../services/mikrotik-services');
    const result = await mikrotikServices.arpPing(device, target, { interface: iface, count });
    
    return { data: result };
  },

  async generateRadiusConfig(ctx) {
    const { id } = ctx.params;
    const { userData, radiusConfig, applyConfig } = ctx.request.body;
    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    const mikrotikServices = require('../services/mikrotik-services');
    const result = await mikrotikServices.generateRadiusConfig(device, userData, radiusConfig, applyConfig);
    
    return { data: result };
  },

  // ==========================================
  // DHCP Lease Binding Methods
  // ==========================================

  /**
   * Sync DHCP leases with database devices and add unique identifiers
   * POST /api/mikrotik-devices/:id/sync-dhcp-bindings
   */
  async syncDHCPBindings(ctx) {
    const { id } = ctx.params;
    const { dryRun = false, updateExisting = true, createMissing = true } = ctx.request.body || {};

    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id, {
      publicationState: 'preview'
    });

    if (!device) {
      return ctx.notFound('Urządzenie MikroTik nie znalezione');
    }

    const dhcpBindingService = require('../../../services/MIKROTIK/dhcp-lease-binding-service');
    
    const deviceConfig = {
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728
    };

    try {
      const result = await dhcpBindingService.syncDHCPLeases(deviceConfig, strapi, {
        dryRun,
        updateExisting,
        createMissing
      });

      return {
        data: {
          mikrotikDevice: {
            id: device.id,
            name: device.deviceName,
            ipAddress: device.ipAddress
          },
          ...result
        }
      };
    } catch (error) {
      strapi.log.error('Error syncing DHCP bindings:', error);
      return ctx.badRequest(`Błąd synchronizacji DHCP: ${error.message}`);
    }
  },

  /**
   * Preview DHCP binding sync (dry run)
   * POST /api/mikrotik-devices/:id/preview-dhcp-bindings
   */
  async previewDHCPBindings(ctx) {
    const { id } = ctx.params;

    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id, {
      publicationState: 'preview'
    });

    if (!device) {
      return ctx.notFound('Urządzenie MikroTik nie znalezione');
    }

    const dhcpBindingService = require('../../../services/MIKROTIK/dhcp-lease-binding-service');
    
    const deviceConfig = {
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728
    };

    try {
      const result = await dhcpBindingService.syncDHCPLeases(deviceConfig, strapi, {
        dryRun: true,
        updateExisting: true,
        createMissing: true
      });

      return {
        data: {
          mikrotikDevice: {
            id: device.id,
            name: device.deviceName,
            ipAddress: device.ipAddress
          },
          preview: true,
          ...result
        }
      };
    } catch (error) {
      strapi.log.error('Error previewing DHCP bindings:', error);
      return ctx.badRequest(`Błąd podglądu synchronizacji: ${error.message}`);
    }
  },

  /**
   * Get DHCP binding status for a MAC address
   * GET /api/mikrotik-devices/:id/dhcp-binding-status/:macAddress
   */
  async getDHCPBindingStatus(ctx) {
    const { id, macAddress } = ctx.params;

    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id, {
      publicationState: 'preview'
    });

    if (!device) {
      return ctx.notFound('Urządzenie MikroTik nie znalezione');
    }

    const dhcpBindingService = require('../../../services/MIKROTIK/dhcp-lease-binding-service');
    
    const deviceConfig = {
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728
    };

    try {
      const result = await dhcpBindingService.getBindingStatus(deviceConfig, macAddress);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error getting DHCP binding status:', error);
      return ctx.badRequest(`Błąd sprawdzania statusu: ${error.message}`);
    }
  },

  /**
   * Remove DHCP binding from a MAC address
   * DELETE /api/mikrotik-devices/:id/dhcp-binding/:macAddress
   */
  async removeDHCPBinding(ctx) {
    const { id, macAddress } = ctx.params;

    const device = await strapi.entityService.findOne('api::mikrotik-device.mikrotik-device', id, {
      publicationState: 'preview'
    });

    if (!device) {
      return ctx.notFound('Urządzenie MikroTik nie znalezione');
    }

    const dhcpBindingService = require('../../../services/MIKROTIK/dhcp-lease-binding-service');
    
    const deviceConfig = {
      host: device.ipAddress,
      username: device.username,
      password: device.password,
      port: device.apiPort || 8728
    };

    try {
      const result = await dhcpBindingService.removeBinding(deviceConfig, macAddress);
      return { data: result };
    } catch (error) {
      strapi.log.error('Error removing DHCP binding:', error);
      return ctx.badRequest(`Błąd usuwania powiązania: ${error.message}`);
    }
  },

  /**
   * Sync DHCP bindings for all MikroTik devices
   * POST /api/mikrotik-devices/sync-all-dhcp-bindings
   */
  async syncAllDHCPBindings(ctx) {
    const { dryRun = false, updateExisting = true, createMissing = true } = ctx.request.body || {};

    const dhcpBindingService = require('../../../services/MIKROTIK/dhcp-lease-binding-service');

    try {
      const result = await dhcpBindingService.syncAllMikrotikDevices(strapi, {
        dryRun,
        updateExisting,
        createMissing
      });

      return { data: result };
    } catch (error) {
      strapi.log.error('Error syncing all DHCP bindings:', error);
      return ctx.badRequest(`Błąd synchronizacji wszystkich urządzeń: ${error.message}`);
    }
  }
}));
