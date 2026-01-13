/**
 * Strapi Plugins Configuration
 * 
 * Copy this file to plugins.ts and uncomment plugins you want to use
 * 
 * Available Plugins:
 * - Documentation: Auto-generate API docs
 * - Sentry: Error monitoring (production)
 * - GraphQL: GraphQL API endpoint (optional)
 */

export default ({ env }) => ({
  /**
   * Users & Permissions Plugin
   * Required for authentication
   */
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET'),
    },
  },
  
  /**
   * Custom TERYT Import Plugin
   * For Polish location data import
   */
  'teryt-import': {
    enabled: true,
    resolve: './src/plugins/teryt-import',
  },
  
  /**
   * Documentation Plugin
   * Auto-generates API documentation
   * 
   * Install: npm install @strapi/plugin-documentation@latest
   * Access: http://localhost:1337/documentation
   */
  // documentation: {
  //   enabled: true,
  //   config: {
  //     openapi: '3.0.0',
  //     info: {
  //       version: '1.0.0',
  //       title: 'CRM API Documentation',
  //       description: 'API documentation for CRM/ISP Management System',
  //       contact: {
  //         name: 'API Support',
  //       },
  //     },
  //     servers: [
  //       {
  //         url: env('API_URL', 'http://localhost:1337'),
  //         description: 'Development server',
  //       },
  //     ],
  //     'x-strapi-config': {
  //       path: '/documentation',
  //       showGeneratedFiles: true,
  //       generateDefaultResponse: true,
  //     },
  //   },
  // },
  
  /**
   * Sentry Plugin
   * Error monitoring and performance tracking
   * 
   * Install: npm install @strapi/plugin-sentry@latest
   * Requires: SENTRY_DSN in .env
   */
  // sentry: {
  //   enabled: env('NODE_ENV') === 'production' && env('SENTRY_DSN'),
  //   config: {
  //     dsn: env('SENTRY_DSN'),
  //     sendMetadata: true,
  //     init: {
  //       environment: env('SENTRY_ENVIRONMENT', 'development'),
  //       tracesSampleRate: 1.0,
  //     },
  //   },
  // },
  
  /**
   * GraphQL Plugin
   * GraphQL API endpoint
   * 
   * Install: npm install @strapi/plugin-graphql@latest
   * Access: http://localhost:1337/graphql
   */
  // graphql: {
  //   enabled: env('ENABLE_GRAPHQL', 'false') === 'true',
  //   config: {
  //     endpoint: '/graphql',
  //     shadowCRUD: true,
  //     playgroundAlways: env('NODE_ENV') === 'development',
  //     depthLimit: 7,
  //     amountLimit: 100,
  //   },
  // },
});








