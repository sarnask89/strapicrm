'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/ipam/allocate',
      handler: 'ip-address.allocate',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/ipam/release',
      handler: 'ip-address.release',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/ipam/reserve',
      handler: 'ip-address.reserve',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/ipam/ip/:ipAddress',
      handler: 'ip-address.getInfo',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/ipam/customer/:customerId/ips',
      handler: 'ip-address.getByCustomer',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/ipam/subnet/:subnetId/utilization',
      handler: 'ip-address.getSubnetUtilization',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'GET',
      path: '/ipam/subnets',
      handler: 'ip-address.listSubnets',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
    {
      method: 'POST',
      path: '/ipam/ipv6',
      handler: 'ip-address.ipv6Manage',
      config: {
        policies: ['policies.is-authenticated'],
      },
    },
  ],
};




