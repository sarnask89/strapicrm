// import type { Core } from '@strapi/strapi';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    // Configure permissions for Public role on startup
    // This ensures API endpoints are accessible
    try {
      // Try multiple path resolutions for the script
      const path = require('path');
      const fs = require('fs');
      
      // Try different possible paths
      const possiblePaths = [
        path.join(process.cwd(), 'scripts', 'configure-permissions-bootstrap.js'),
        path.join(process.cwd(), 'src', '..', 'scripts', 'configure-permissions-bootstrap.js'),
        path.join(__dirname, '..', 'scripts', 'configure-permissions-bootstrap.js'),
        path.join(__dirname, '..', '..', 'scripts', 'configure-permissions-bootstrap.js'),
      ];
      
      let scriptPath = null;
      for (const tryPath of possiblePaths) {
        if (fs.existsSync(tryPath)) {
          scriptPath = tryPath;
          break;
        }
      }
      
      if (!scriptPath) {
        strapi.log.warn('Could not find configure-permissions-bootstrap.js script');
        strapi.log.info('Tried paths:', possiblePaths);
        strapi.log.info('You can configure permissions manually in admin panel');
        return;
      }
      
      strapi.log.info(`Loading permissions script from: ${scriptPath}`);
      delete require.cache[require.resolve(scriptPath)]; // Clear cache
      const configurePermissions = require(scriptPath);
      await configurePermissions(strapi);
    } catch (error) {
      // Don't fail startup if permissions script has issues
      strapi.log.warn('Could not auto-configure permissions:', error.message);
      strapi.log.warn('Error details:', error.stack);
      strapi.log.info('You can configure permissions manually in admin panel');
    }
  },
};
