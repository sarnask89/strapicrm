import { factories } from '@strapi/strapi';
import mikrotikServices from '../services/mikrotik-services';

async function getDeviceWithPassword(strapi: any, id: string) {
  // Use db.query to get private fields like password
  const device = await strapi.db.query('api::mikrotik-device.mikrotik-device').findOne({
    where: { documentId: id },
    select: ['id', 'documentId', 'deviceName', 'ipAddress', 'username', 'password', 'apiPort'],
  });
  return device;
}

export default factories.createCoreController('api::mikrotik-device.mikrotik-device', ({ strapi }) => ({
  async listBridgeHosts(ctx: any) {
    const { id } = ctx.params;
    const device = await getDeviceWithPassword(strapi, id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    try {
      const result = await mikrotikServices.listBridgeHosts(device);
      return { data: result };
    } catch (error: any) {
      strapi.log.error('listBridgeHosts error:', error);
      return ctx.badRequest(error.message);
    }
  },

  async listDHCPLeases(ctx: any) {
    const { id } = ctx.params;
    const { status, server } = ctx.query;
    const device = await getDeviceWithPassword(strapi, id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    try {
      const result = await mikrotikServices.listDHCPLeases(device, { status, server });
      return { data: result };
    } catch (error: any) {
      strapi.log.error('listDHCPLeases error:', error);
      return ctx.badRequest(error.message);
    }
  },

  async ping(ctx: any) {
    const { id } = ctx.params;
    const { target, count, interval, size } = ctx.request.body;
    
    const device = await getDeviceWithPassword(strapi, id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    try {
      const result = await mikrotikServices.ping(device, target, { count, interval, size });
      return { data: result };
    } catch (error: any) {
      strapi.log.error('ping error:', error);
      return ctx.badRequest(error.message);
    }
  },

  async arpPing(ctx: any) {
    const { id } = ctx.params;
    const { target, interface: iface, count } = ctx.request.body;
    
    const device = await getDeviceWithPassword(strapi, id);
    
    if (!device) {
      return ctx.notFound('Urządzenie nie znalezione');
    }

    try {
      const result = await mikrotikServices.arpPing(device, target, { interface: iface, count });
      return { data: result };
    } catch (error: any) {
      strapi.log.error('arpPing error:', error);
      return ctx.badRequest(error.message);
    }
  },
}));

