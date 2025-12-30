/**
 * Centralized application constants.
 * This file serves as the single source of truth for all "magic strings" and values.
 */

/**
 * @readonly
 * @enum {string}
 */
const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

/**
 * @readonly
 * @enum {string}
 */
const RAFFLE_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  FINISHED: 'finished',
  CANCELLED: 'cancelled',
};

/**
 * @readonly
 * @enum {string}
 */
const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

/**
 * @readonly
 * @enum {string}
 */
const TICKET_STATUS = {
  PURCHASED: 'purchased',
  WINNING: 'winning',
};

// Application-wide messages
const MESSAGES = {
  USER_NOT_FOUND: 'User not found.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  ACCESS_DENIED: 'Access denied. Insufficient permissions.',
  // ... add more messages as needed
};

module.exports = {
  USER_ROLES,
  RAFFLE_STATUS,
  PAYMENT_STATUS,
  TICKET_STATUS,
  MESSAGES,
};