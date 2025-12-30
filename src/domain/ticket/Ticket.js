/**
 * @fileoverview The Ticket Aggregate Root.
 * Represents a single ticket within a raffle, including its state and ownership.
 * It is the source of truth for a single ticket's lifecycle.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const AggregateRoot = require('../shared/AggregateRoot');
const TicketStatus = require('./TicketStatus');

/**
 * Represents a Ticket as an Aggregate Root.
 * An aggregate is a cluster of associated objects that are treated as a single unit for data changes.
 * A single ticket is its own aggregate, as it has a distinct identity and lifecycle.
 */
class Ticket extends AggregateRoot {
  /**
   * Creates an instance of a Ticket.
   * @param {string|null} [id] - The unique identifier for the ticket.
   * @param {number} number - The actual ticket number.
   * @param {string} raffleId - The ID of the raffle this ticket belongs to.
   * @param {string|null} [userId=null] - The ID of the user who owns this ticket.
   * @param {TicketStatus} [status=TicketStatus.AVAILABLE] - The current status of the ticket.
   * @param {Date|null} [createdAt] - The creation timestamp.
   * @param {Date|null} [updatedAt] - The last update timestamp.
   */
  constructor(id, number, raffleId, userId = null, status = TicketStatus.AVAILABLE, createdAt, updatedAt) {
    super(id, createdAt, updatedAt);

    // --- Private State ---
    /**
     * The unique number of the ticket within its raffle.
     * @type {number}
     * @private
     */
    this._number = number;

    /**
     * The ID of the raffle this ticket belongs to.
     * @type {string}
     * @private
     */
    this._raffleId = raffleId;

    /**
     * The ID of the user who currently owns this ticket.
     * @type {string|null}
     * @private
     */
    this._userId = userId;

    /**
     * The current status of the ticket.
     * @type {TicketStatus}
     * @private
     */
    this._status = status;
  }

  // --- Public Getters ---
  /** @returns {number} */
  get number() { return this._number; }
  /** @returns {string} */
  get raffleId() { return this._raffleId; }
  /** @returns {string|null} */
  get userId() { return this._userId; }
  /** @returns {TicketStatus} */
  get status() { return this._status; }

  /**
   * Checks if the ticket is currently available for purchase.
   * @returns {boolean} True if the status is AVAILABLE, false otherwise.
   */
  isAvailable() {
    return this._status === TicketStatus.AVAILABLE;
  }

  /**
   * Checks if the ticket is owned by a specific user.
   * @param {string} userId - The user ID to check against.
   * @returns {boolean} True if the ticket belongs to the user, false otherwise.
   */
  isOwnedBy(userId) {
    return this._userId === userId;
  }

  // --- Business Logic / State-Changing Methods ---
  /**
   * Marks the ticket as reserved by a user.
   * An invariant is checked: the ticket must be available.
   * @param {string} userId - The ID of the user reserving the ticket.
   * @throws {Error} If the ticket is not available.
   */
  reserveFor(userId) {
    if (!this.isAvailable()) {
      throw new Error(`No se puede reservar el ticket ${this._number}. No está disponible.`);
    }
    this._userId = userId;
    this._status = TicketStatus.RESERVED;
    this._touch();
  }

  /**
   * Marks the ticket as sold.
   * An invariant is checked: the ticket must be reserved.
   * @throws {Error} If the ticket is not currently reserved.
   */
  markAsSold() {
    if (this._status !== TicketStatus.RESERVED) {
      throw new Error(`No se puede marcar como vendido el ticket ${this._number}. No está reservado.`);
    }
    this._status = TicketStatus.SOLD;
    this._touch();
  }

  /**
   * Marks the ticket as the winning ticket in a draw.
   * An invariant is checked: the ticket must be sold.
   * @throws {Error} If the ticket is not currently sold.
   */
  markAsWinning() {
    if (this._status !== TicketStatus.SOLD) {
      throw new Error(`No se puede marcar como ganador el ticket ${this._number}. No ha sido vendido.`);
    }
    this._status = TicketStatus.WINNING;
    this._touch();
  }

  /**
   * Returns a plain object representation of the ticket.
   * It extends the base `toObject` to include ticket-specific state.
   * @returns {Object<string, any>} A plain object representation.
   */
  toObject() {
    const baseObject = super.toObject();
    return {
      ...baseObject,
      number: this.number,
      raffleId: this.raffleId,
      userId: this.userId,
      status: this.status,
    };
  }
}

module.exports = Ticket;