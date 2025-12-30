/**
 * @fileoverview Value Object defining the immutable states of a Payment.
 * Provides a type-safe and centralized way to manage payment status throughout the application.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * An immutable object representing the lifecycle statuses of a Payment.
 * Using Object.freeze ensures these constants cannot be reassigned or modified at runtime.
 */
const PaymentStatus = {
  /**
   * The payment has been initiated but not yet processed by any payment gateway.
   * @type {string}
   * @readonly
   */
  PENDING: 'PENDING',

  /**
   * The payment was successfully processed and the associated action (e.g., ticket purchase) is complete.
   * @type {string}
   * @readonly
   */
  COMPLETED: 'COMPLETED',

  /**
   * The payment failed to process (e.g., insufficient funds, card declined).
   * @type {string}
   * @readonly
   */
  FAILED: 'FAILED',

  /**
   * The payment was refunded back to the user.
   * @type {string}
   * @readonly
   */
  REFUNDED: 'REFUNDED',

  /**
   * The payment is being reviewed, typically for fraud or manual review.
   * @type {string}
   * @readonly
   */
  UNDER_REVIEW: 'UNDER_REVIEW',
};

module.exports = Object.freeze(PaymentStatus);