export default ({ env }) => ({
  /**
   * Make the users-permissions JWT secret explicit so production boots reliably.
   * (In development, Strapi can auto-generate a JWT secret if missing.)
   */
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET'),
    },
  },
  
  'teryt-import': {
    enabled: true,
    resolve: './src/plugins/teryt-import',
  },
});
