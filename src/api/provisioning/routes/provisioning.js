'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/provisioning/activate',
      handler: 'provisioning.activateService',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/provisioning/vlan',
      handler: 'provisioning.manageVLAN',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/provisioning/dhcp',
      handler: 'provisioning.manageDHCP',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/provisioning/radius',
      handler: 'provisioning.manageRadius',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};




