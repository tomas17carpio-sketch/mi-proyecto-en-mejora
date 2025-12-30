/**
 * @fileoverview Value Object defining the possible statuses of a Raffle.
 * Provides an immutable, type-safe set of constants for raffle states.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * An immutable object representing the lifecycle statuses of a Raffle aggregate.
 * Using Object.freeze ensures that these constants cannot be reassigned or modified at runtime.
 */
const RaffleStatus = {
  /**
   * The raffle has been created but is not yet active for ticket sales.
   * @type {string}
   * @readonly
   */
  DRAFT: 'DRAFT',

  /**
   * The raffle is active and tickets are available for purchase.
   * @type {string}
   * @readonly
   */
  ACTIVE: 'ACTIVE',

  /**
   * Ticket sales have ended and the raffle is awaiting the draw.
   * @type {string}
   * @readonly
   */
  CLOSED: 'CLOSED',

  /**
   * The draw has been performed and a winner has been selected.
   * @type {string}
   * @readonly
   */
  DRAWN: 'DRAWN',

  /**
   * The raffle has been cancelled.
   * @type {string}
   * @readonly
   */
  CANCELLED: 'CANCELLED',
};

module.exports = Object.freeze(RaffleStatus);