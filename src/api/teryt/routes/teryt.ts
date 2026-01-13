export default {
  routes: [
    {
      method: 'GET',
      path: '/teryt/stats',
      handler: 'teryt.stats',
      config: { auth: false }
    },
    {
      method: 'POST',
      path: '/teryt/import/terc',
      handler: 'teryt.importTerc',
      config: { auth: false }
    },
    {
      method: 'DELETE',
      path: '/teryt/clear',
      handler: 'teryt.clear',
      config: { auth: false }
    },
    {
      method: 'GET',
      path: '/teryt/fix-permissions',
      handler: 'teryt.fixPermissions',
      config: { auth: false }
    }
  ]
}
