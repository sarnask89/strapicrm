/**
 * Device lifecycles for IP and MAC address validation
 */

// IP address validation regex (IPv4)
const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

// MAC address validation regex (supports both : and - separators)
const MAC_REGEX = /^(?:[0-9A-Fa-f]{2}[:-]){5}(?:[0-9A-Fa-f]{2})$/;

function validateIPAddress(ip: string | null | undefined): boolean {
  if (!ip) return true; // Allow empty/null
  return IP_REGEX.test(ip.trim());
}

function validateMACAddress(mac: string | null | undefined): boolean {
  if (!mac) return true; // Allow empty/null
  return MAC_REGEX.test(mac.trim());
}

export default {
  async beforeCreate(event: any) {
    const { data } = event.params;

    // Validate IP address format
    if (data.ipAddress && !validateIPAddress(data.ipAddress)) {
      throw new Error('Invalid IP address format. Expected format: XXX.XXX.XXX.XXX (e.g., 192.168.1.1)');
    }

    // Validate MAC address format
    if (data.macAddress && !validateMACAddress(data.macAddress)) {
      throw new Error('Invalid MAC address format. Expected format: XX:XX:XX:XX:XX:XX or XX-XX-XX-XX-XX-XX (e.g., 00:11:22:33:44:55)');
    }

    // Check uniqueness of IP address if provided
    if (data.ipAddress) {
      const existingDevices = await strapi.entityService.findMany('api::device.device', {
        filters: { ipAddress: data.ipAddress },
      });
      if (existingDevices && existingDevices.length > 0) {
        throw new Error(`IP address ${data.ipAddress} is already in use by another device`);
      }
    }

    // Check uniqueness of MAC address if provided
    if (data.macAddress) {
      const existingDevices = await strapi.entityService.findMany('api::device.device', {
        filters: { macAddress: data.macAddress },
      });
      if (existingDevices && existingDevices.length > 0) {
        throw new Error(`MAC address ${data.macAddress} is already in use by another device`);
      }
    }
  },

  async beforeUpdate(event: any) {
    const { data, where } = event.params;

    // Validate IP address format
    if (data.ipAddress !== undefined) {
      if (data.ipAddress && !validateIPAddress(data.ipAddress)) {
        throw new Error('Invalid IP address format. Expected format: XXX.XXX.XXX.XXX (e.g., 192.168.1.1)');
      }

      // Check uniqueness of IP address if provided (excluding current device)
      if (data.ipAddress) {
        const existingDevices = await strapi.entityService.findMany('api::device.device', {
          filters: {
            ipAddress: data.ipAddress,
            id: { $ne: where.id },
          },
        });
        if (existingDevices && existingDevices.length > 0) {
          throw new Error(`IP address ${data.ipAddress} is already in use by another device`);
        }
      }
    }

    // Validate MAC address format
    if (data.macAddress !== undefined) {
      if (data.macAddress && !validateMACAddress(data.macAddress)) {
        throw new Error('Invalid MAC address format. Expected format: XX:XX:XX:XX:XX:XX or XX-XX-XX-XX-XX-XX (e.g., 00:11:22:33:44:55)');
      }

      // Check uniqueness of MAC address if provided (excluding current device)
      if (data.macAddress) {
        const existingDevices = await strapi.entityService.findMany('api::device.device', {
          filters: {
            macAddress: data.macAddress,
            id: { $ne: where.id },
          },
        });
        if (existingDevices && existingDevices.length > 0) {
          throw new Error(`MAC address ${data.macAddress} is already in use by another device`);
        }
      }
    }
  },
};

