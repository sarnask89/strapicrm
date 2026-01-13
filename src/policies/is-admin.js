'use strict';

/**
 * Policy to check if user is an admin
 * Usage: 'policies.is-admin'
 */
module.exports = async (policyContext, config, { strapi }) => {
  const { user } = policyContext.state;

  if (!user) {
    return policyContext.unauthorized('You must be authenticated to access this resource.');
  }

  // Check if user has admin role (default role or custom role check)
  const userRoles = user.role || user.roles || [];
  const isAdmin = Array.isArray(userRoles)
    ? userRoles.some(role => role.type === 'admin' || role.name === 'Administrator' || role.name === 'Admin')
    : userRoles.type === 'admin' || userRoles.name === 'Administrator' || userRoles.name === 'Admin';

  if (!isAdmin) {
    return policyContext.forbidden('You must be an administrator to access this resource.');
  }

  return true;
};

