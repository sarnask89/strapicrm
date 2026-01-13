import path from 'path';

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
  
  /**
   * Elasticsearch Plugin
   * Enables Elasticsearch integration for advanced search and GPS-based queries
   * Documentation: https://www.npmjs.com/package/@geeky-biz/strapi-plugin-elasticsearch
   */
  'elasticsearch': {
    enabled: true,
    config: {
      indexingCronSchedule: env('ELASTIC_CRON_SCHEDULE', '00 23 * * *'), // Daily at 11 PM
      searchConnector: {
        host: env('ELASTIC_HOST', 'http://localhost:9200'),
        username: env('ELASTIC_USERNAME', ''), // Optional
        password: env('ELASTIC_PASSWORD', ''), // Optional
        certificate: env('ELASTIC_CERT_PATH') 
          ? path.join(__dirname, env('ELASTIC_CERT_PATH')) 
          : undefined, // Optional, for SSL
      },
      indexAliasName: env('ELASTIC_ALIAS_NAME', 'strapi-crm'),
      allowIndexingMetadataFields: false,
    },
  },
  
  /**
   * Documentation Plugin
   * NOTE: Temporarily disabled - compatibility issue with Strapi 5.33.0
   * The @strapi/plugin-documentation may not be fully compatible with Strapi 5.x
   * 
   * Alternative: Use GraphQL plugin or generate OpenAPI docs manually
   * 
   * documentation: {
   *   enabled: true,
   *   config: {
   *     openapi: '3.0.0',
   *     info: {
   *       version: '1.0.0',
   *       title: 'CRM API Documentation',
   *       description: 'API documentation for CRM/ISP Management System',
   *     },
   *   },
   * },
   */
});
