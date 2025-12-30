/**
 * @fileoverview Value Object defining granular permissions for a User.
 * Uses a Set for efficient permission checking and representation.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * An immutable object representing granular permissions a user can have.
 * Each permission is a string. A Set is used for efficient O(1) lookups.
 */
const UserPermissions = {
  // --- Raffle Permissions ---
  /**
   * Permission to create a new raffle.
   * @type {string}
   * @readonly
   */
  CREATE_RAFFLE: 'create_raffle',

  /**
   * Permission to update any raffle.
   * @type {string}
   * @readonly
   */
  UPDATE_RAFFLE: 'update_raffle',

  /**
   * Permission to delete any raffle.
   * @type {string}
   * @readonly
   */
  DELETE_RAFFLE: 'delete_raffle',

  /**
   * Permission to perform a draw on a raffle.
   * @type {string}
   * @readonly
   */
  PERFORM_DRAW: 'perform_draw',

  // --- User Management Permissions ---
  /**
   * Permission to view a list of all users.
   * @type {string}
   * @readonly
   */
  VIEW_USERS: 'view_users',

  /**
   * Permission to ban or unban a user.
   * @type {string}
   * @readonly
   */
  MANAGE_USER_STATUS: 'manage_user_status',
};

module.exports = Object.freeze(UserPermissions);