/**
 * @fileoverview The User Aggregate Root.
 * Represents a user in the system, encapsulating their identity, profile, and credentials.
 * It is the source of truth for user-related business rules and events.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const AggregateRoot = require('../shared/AggregateRoot');
const UserRoles = require('./UserRoles');
const UserRegisteredEvent = require('../../application-services/events/events/UserRegisteredEvent');
const UserPasswordChangedEvent = require('../../application-services/events/events/UserPasswordChangedEvent'); // Assuming this event exists

/**
 * Represents a User as an Aggregate Root.
 * It encapsulates user data and enforces business invariants.
 */
class User extends AggregateRoot {
  /**
   * Creates an instance of a User.
   * @param {string|null} [id] - The unique identifier for the user.
   * @param {string} name - The user's full name.
   * @param {string} email - The user's unique email address.
   * @param {string} hashedPassword - The user's securely hashed password.
   * @param {UserRoles} [role=UserRoles.USER] - The user's role.
   * @param {boolean} [isActive=true] - Whether the user account is active.
   * @param {Date|null} [createdAt] - The creation timestamp.
   * @param {Date|null} [updatedAt] - The last update timestamp.
   */
  constructor(id, name, email, hashedPassword, role = UserRoles.USER, isActive = true, createdAt, updatedAt) {
    super(id, createdAt, updatedAt);

    // --- Private State ---
    /**
     * The user's full name.
     * @type {string}
     * @private
     */
    this._name = name;

    /**
     * The user's unique email address.
     * @type {string}
     * @private
     */
    this._email = email;

    /**
     * The user's securely hashed password.
     * @type {string}
     * @private
     */
    this._hashedPassword = hashedPassword;

    /**
     * The user's role, based on the UserRoles value object.
     * @type {string}
     * @private
     */
    this._role = role;

    /**
     * Indicates if the user account is currently active.
     * @type {boolean}
     * @private
     */
    this._isActive = isActive;
  }

  // --- Public Getters ---
  /** @returns {string} */
  get name() { return this._name; }
  /** @returns {string} */
  get email() { return this._email; }
  /** @returns {string} */
  get hashedPassword() { return this._hashedPassword; }
  /** @returns {string} */
  get role() { return this._role; }
  /** @returns {boolean} */
  get isActive() { return this._isActive; }

  // --- Business Logic / State-Changing Methods ---
  /**
   * Changes the user's password and dispatches a domain event.
   * @param {string} newHashedPassword - The new securely hashed password.
   */
  changePassword(newHashedPassword) {
    if (!newHashedPassword || typeof newHashedPassword !== 'string') {
      throw new Error('La nueva contraseña hasheada debe ser una cadena de texto no vacía.');
    }
    if (newHashedPassword === this._hashedPassword) {
      throw new Error('La nueva contraseña no puede ser igual a la contraseña actual.');
    }

    this._hashedPassword = newHashedPassword;
    this._touch();
    this._addDomainEvent(UserPasswordChangedEvent, { userId: this.id });
  }

  /**
   * Deactivates the user account.
   * This is a soft delete. The user remains in the system but cannot log in.
   */
  deactivate() {
    if (!this._isActive) {
      throw new Error('La cuenta de usuario ya está inactiva.');
    }
    this._isActive = false;
    this._touch();
    // You could add a UserDeactivatedEvent here if needed.
  }

  /**
   * Checks if the user has a specific permission.
   * This method would typically interact with a Permission Value Object or a Role object.
   * @param {string} permission - The permission to check (from UserPermissions).
   * @returns {boolean} True if the user has the permission, false otherwise.
   */
  hasPermission(permission) {
    // A simple implementation for now. A more complex system could link roles to a set of permissions.
    if (this._role === UserRoles.ADMIN) {
      return true; // Admins have all permissions
    }
    // Add logic here for USER role if you have granular permissions
    // return this._rolePermissions.has(permission);
    return false;
  }

  /**
   * Returns a plain object representation of the user, excluding sensitive data.
   * The password hash is never exposed.
   * @returns {Object<string, any>} A plain object representation.
   */
  toObject() {
    const baseObject = super.toObject();
    return {
      ...baseObject,
      name: this.name,
      email: this.email,
      role: this.role,
      isActive: this.isActive,
      // Note: hashedPassword is intentionally excluded from the output for security.
    };
  }
}

module.exports = User;