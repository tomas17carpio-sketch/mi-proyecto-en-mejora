/**
 * @fileoverview Type definitions for the User domain entity using JSDoc.
 * This provides contracts and enables autocompletion in modern IDEs.
 */

/**
 * Represents a User entity in the domain layer.
 * @typedef {object} UserDomain
 * @property {string} id - The unique identifier of the user.
 * @property {string} name - The user's full name.
 * @property {string} email - The user's email address.
 * @property {string[]} roles - An array of roles assigned to the user (e.g., ['user']).
 * @property {boolean} isActive - Whether the user account is active.
 * @property {Date} createdAt - The date the user was created.
 * @property {Date} updatedAt - The date the user was last updated.
 */