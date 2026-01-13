'use strict';

/**
 * Policy to check if user owns the resource or is an admin
 * Usage: 'policies.is-owner-or-admin'
 * Config: { model: 'api::model.model', field: 'customer' }
 */
module.exports = async (policyContext, config, { strapi }) => {
  const { user } = policyContext.state;
  const { id } = policyContext.params;

  if (!user) {
    return policyContext.unauthorized('You must be authenticated to access this resource.');
  }

  // Check if user is admin
  const userRoles = user.role || user.roles || [];
  const isAdmin = Array.isArray(userRoles)
    ? userRoles.some(role => role.type === 'admin' || role.name === 'Administrator' || role.name === 'Admin')
    : userRoles.type === 'admin' || userRoles.name === 'Administrator' || userRoles.name === 'Admin';

  if (isAdmin) {
    return true;
  }

  // Check ownership if model is specified
  if (config && config.model && id) {
    try {
      const entity = await strapi.entityService.findOne(config.model, id, {
        populate: config.field || 'customer',
      });

      if (!entity) {
        return policyContext.notFound('Resource not found.');
      }

      // Check if user owns the resource (assuming customer relation)
      const ownerField = config.field || 'customer';
      const owner = entity[ownerField];
      
      if (owner && (owner.id === user.id || (owner.user && owner.user.id === user.id))) {
        return true;
      }

      return policyContext.forbidden('You can only access your own resources.');
    } catch (error) {
      strapi.log.error('Error in is-owner-or-admin policy:', error);
      return policyContext.internal('An error occurred while checking permissions.');
    }
  }

  // If no model config, allow authenticated users
  return true;
};

