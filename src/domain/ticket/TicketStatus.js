/**
 * @fileoverview Value Object defining the possible statuses of a Ticket.
 * Provides an immutable, type-safe set of constants for ticket states.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * An immutable object representing the lifecycle statuses of a Ticket.
 * Using Object.freeze ensures these constants cannot be reassigned or modified at runtime.
 */
const TicketStatus = {
  /**
   * The ticket has been created but not yet reserved or purchased.
   * It is available in the pool.
   * @type {string}
   * @readonly
   */
  AVAILABLE: 'AVAILABLE',

  /**
   * The ticket has been temporarily reserved by a user in their cart.
   * It is not yet paid for.
   * @type {string}
   * @readonly
   */
  RESERVED: 'RESERVED',

  /**
   * The ticket has been purchased and paid for.
   * It is officially owned by a user.
   * @type {string}
   * @readonly
   */
  SOLD: 'SOLD',

  /**
   * The ticket was part of the winning selection in a draw.
   * This status might be set in addition to SOLD for the winning ticket.
   * @type {string}
   * @readonly
   */
  WINNING: 'WINNING',
};

module.exports = Object.freeze(TicketStatus);