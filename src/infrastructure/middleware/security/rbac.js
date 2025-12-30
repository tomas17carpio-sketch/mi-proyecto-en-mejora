const { ForbiddenError } = require('../../infrastructure/persistence/errors');

/**
 * Role-Based Access Control (RBAC) Middleware Factory.
 * Creates a middleware that checks if the authenticated user has the required roles.
 * This middleware MUST be used after the `authMiddleware`.
 *
 * @param {string[]} allowedRoles - An array of role names that are allowed to access the route.
 * @returns {function} Express middleware.
 */
const rbacMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    // `req.user` is attached by the `authMiddleware`
    if (!req.user || !req.user.roles) {
      return next(new ForbiddenError('You are not authorized to perform this action.'));
    }

    const userRoles = req.user.roles;
    const hasPermission = allowedRoles.some(role => userRoles.includes(role));

    if (!hasPermission) {
      return next(new ForbiddenError('Insufficient permissions.'));
    }

    next();
  };
};

module.exports = rbacMiddleware;