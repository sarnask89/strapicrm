'use strict';

/**
 * Policy to check if user is authenticated
 * Usage: 'policies.is-authenticated'
 * 
 * This policy checks if a user is authenticated by verifying:
 * 1. User exists in policyContext.state.user (populated by users-permissions middleware)
 * 2. If not, tries to authenticate using JWT token from Authorization header
 */
module.exports = async (policyContext, config, { strapi }) => {
  // Check if user is already in state (populated by middleware)
  if (policyContext.state.user) {
    return true;
  }

  // Try to authenticate using JWT token if present
  const authorization =
    policyContext?.request?.header?.authorization ||
    policyContext?.request?.headers?.authorization ||
    policyContext?.headers?.authorization;

  if (typeof authorization === 'string' && authorization.length) {
    try {
      const token = authorization.startsWith('Bearer ')
        ? authorization.slice('Bearer '.length)
        : authorization;

      if (token) {
        // Use users-permissions plugin to verify token
        const jwt = strapi.plugin('users-permissions').service('jwt');
        const { id } = await jwt.verify(token);
        
        // Get user from database
        const user = await strapi.plugin('users-permissions').service('user').fetch(id, {
          populate: ['role'],
        });

        if (user) {
          // Add user to context state
          policyContext.state.user = user;
          return true;
        }
      }
    } catch (error) {
      strapi.log.debug(`JWT verification failed: ${error?.message || 'unknown error'}`);
      // Continue to unauthorized response
    }
  }

  return policyContext.unauthorized('You must be authenticated to access this resource.');
};

