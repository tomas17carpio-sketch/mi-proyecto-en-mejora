/**
 * @fileoverview Value Object defining the possible roles for a User.
 * Provides an immutable, type-safe set of constants for user roles.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * An immutable object representing the roles a user can have.
 * Using Object.freeze ensures these constants cannot be reassigned or modified at runtime.
 */
const UserRoles = {
  /**
   * A standard user with no special administrative privileges.
   * @type {string}
   * @readonly
   */
  USER: 'user',

  /**
   * An administrator user with full system access.
   * @type {string}
   * @readonly
   */
  ADMIN: 'admin',
};

module.exports = Object.freeze(UserRoles);