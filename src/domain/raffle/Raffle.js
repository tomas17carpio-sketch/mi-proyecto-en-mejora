/**
 * @fileoverview The Raffle Aggregate Root.
 * This is the core entity of the Raffle bounded context.
 * It orchestrates business logic, enforces invariants, and is the sole source of domain events for raffles.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const AggregateRoot = require('../shared/AggregateRoot');
const RaffleStatus = require('./RaffleStatus');
const DrawEngine = require('./DrawEngine');
const TicketAllocation = require('./TicketAllocation');
const RaffleCreatedEvent = require('../../application-services/events/events/RaffleCreatedEvent');
const RaffleClosedEvent = require('../../application-services/events/events/RaffleClosedEvent');
const RaffleDrawnEvent = require('../../application-services/events/events/RaffleDrawnEvent');

/**
 * Represents a Raffle as an Aggregate Root.
 * An aggregate is a cluster of associated objects that are treated as a single unit for data changes.
 * This class enforces business invariants and dispatches domain events.
 */
class Raffle extends AggregateRoot {
  /**
   * Creates an instance of a Raffle.
   * This constructor is typically used for reconstituting a raffle from a data store.
   * For creation, a static factory method `create` is recommended.
   * @param {string|null} [id] - The unique identifier for the raffle.
   * @param {string} title - The title of the raffle.
   * @param {string} description - A detailed description of the raffle.
   * @param {number} ticketPrice - The price of a single ticket.
   * @param {number} totalTickets - The total number of tickets available.
   * @param {Date} drawDate - The scheduled date for the draw.
   * @param {Date|null} [createdAt] - The creation timestamp.
   * @param {Date|null} [updatedAt] - The last update timestamp.
   */
  constructor(id, title, description, ticketPrice, totalTickets, drawDate, createdAt, updatedAt) {
    super(id, createdAt, updatedAt);

    // --- State Initialization ---
    /**
     * The title of the raffle.
     * @type {string}
     * @private
     */
    this._title = title;

    /**
     * A detailed description of the raffle.
     * @type {string}
     * @private
     */
    this._description = description;

    /**
     * The price of a single ticket.
     * @type {number}
     * @private
     */
    this._ticketPrice = ticketPrice;

    /**
     * The total number of tickets for the raffle.
     * @type {number}
     * @private
     */
    this._totalTickets = totalTickets;

    /**
     * The scheduled date and time for the draw.
     * @type {Date}
     * @private
     */
    this._drawDate = new Date(drawDate);

    /**
     * The current status of the raffle.
     * @type {RaffleStatus}
     * @private
     */
    this._status = RaffleStatus.DRAFT;

    /**
     * The winning ticket number, determined after the draw.
     * @type {number|null}
     * @private
     */
    this._winningTicketNumber = null;

    /**
     * The ID of the user who won the raffle.
     * @type {string|null}
     * @private
     */
    this._winnerUserId = null;

    /**
     * Manages the allocation and reservation of tickets.
     * @type {TicketAllocation}
     * @private
     */
    this._ticketAllocation = new TicketAllocation(totalTickets);
  }

  // --- Static Factory Method for Creation ---
  /**
   * Factory method to create a new raffle.
   * This is the correct way to create a new aggregate, as it can generate an initial event.
   * @param {string} title - The title of the raffle.
   * @param {string} description - A detailed description of the raffle.
   * @param {number} ticketPrice - The price of a single ticket.
   * @param {number} totalTickets - The total number of tickets available.
   * @param {Date} drawDate - The scheduled date for the draw.
   * @returns {Raffle} A new Raffle aggregate instance in DRAFT status.
   */
  static create(title, description, ticketPrice, totalTickets, drawDate) {
    const raffle = new Raffle(null, title, description, ticketPrice, totalTickets, drawDate, new Date(), new Date());
    raffle._addDomainEvent(RaffleCreatedEvent, { title, description, ticketPrice, totalTickets, drawDate: raffle._drawDate });
    return raffle;
  }

  // --- Public Getters for Read-Only Access ---
  /** @returns {string} */
  get title() { return this._title; }
  /** @returns {string} */
  get description() { return this._description; }
  /** @returns {number} */
  get ticketPrice() { return this._ticketPrice; }
  /** @returns {number} */
  get totalTickets() { return this._totalTickets; }
  /** @returns {Date} */
  get drawDate() { return this._drawDate; }
  /** @returns {RaffleStatus} */
  get status() { return this._status; }
  /** @returns {number|null} */
  get winningTicketNumber() { return this._winningTicketNumber; }
  /** @returns {string|null} */
  get winnerUserId() { return this._winnerUserId; }
  /** @returns {TicketAllocation} */
  get ticketAllocation() { return this._ticketAllocation; }
  /** @returns {number} */
  get availableTickets() { return this._ticketAllocation.getAvailableTickets().length; }

  // --- Business Logic / State-Changing Methods ---

  /**
   * Opens the raffle for ticket sales.
   * An invariant is checked: the raffle must be in DRAFT status.
   * @throws {Error} If the raffle is not in DRAFT status.
   */
  openForSale() {
    if (this._status !== RaffleStatus.DRAFT) {
      throw new Error('Solo se puede abrir para la venta una rifa en estado BORRADOR.');
    }
    this._status = RaffleStatus.ACTIVE;
    this._touch();
  }

  /**
   * Closes the raffle, preventing further ticket sales.
   * An invariant is checked: the raffle must be in ACTIVE status.
   * @throws {Error} If the raffle is not in ACTIVE status.
   */
  closeForSale() {
    if (this._status !== RaffleStatus.ACTIVE) {
      throw new Error('Solo se puede cerrar para la venta una rifa en estado ACTIVA.');
    }
    this._status = RaffleStatus.CLOSED;
    this._touch();
    this._addDomainEvent(RaffleClosedEvent, { drawDate: this._drawDate });
  }

  /**
   * Marks a specific ticket number as sold.
   * This method delegates the logic to the TicketAllocation value object.
   * An invariant is checked: the raffle must be in ACTIVE status.
   * @param {number} ticketNumber - The ticket number to mark as sold.
   * @throws {Error} If the raffle is not ACTIVE or the ticket is not available.
   */
  markTicketAsSold(ticketNumber) {
    if (this._status !== RaffleStatus.ACTIVE) {
      throw new Error('No se pueden vender tickets en una rifa que no está ACTIVA.');
    }
    this._ticketAllocation = this._ticketAllocation.reserve([ticketNumber]);
    this._touch();
  }

  /**
   * Performs the raffle draw and selects a winner.
   * This is a critical business operation.
   * An invariant is checked: the raffle must be in CLOSED status and there must be available tickets.
   * @param {string} winnerUserId - The ID of the user who is declared the winner.
   * @throws {Error} If the raffle is not in CLOSED status or no tickets are available.
   */
  performDraw(winnerUserId) {
    if (this._status !== RaffleStatus.CLOSED) {
      throw new Error('El sorteo solo se puede realizar en una rifa en estado CERRADA.');
    }

    const availableTickets = this._ticketAllocation.getAvailableTickets();
    if (availableTickets.length === 0) {
      throw new Error('No se puede realizar el sorteo si no hay tickets disponibles.');
    }

    const winningNumber = DrawEngine.performDraw(availableTickets);

    this._winningTicketNumber = winningNumber;
    this._winnerUserId = winnerUserId;
    this._status = RaffleStatus.DRAWN;
    this._touch();

    this._addDomainEvent(RaffleDrawnEvent, {
      winningTicketNumber: this._winningTicketNumber,
      winnerUserId: this._winnerUserId,
      drawDate: new Date(),
    });
  }

  /**
   * Returns a plain object representation of the raffle aggregate.
   * This is useful for serialization (e.g., sending a JSON response).
   * It extends the base `toObject` to include raffle-specific state.
   * @returns {Object<string, any>} A plain object representation.
   */
  toObject() {
    const baseObject = super.toObject();
    return {
      ...baseObject,
      title: this.title,
      description: this.description,
      ticketPrice: this.ticketPrice,
      totalTickets: this.totalTickets,
      availableTickets: this.availableTickets,
      drawDate: this.drawDate.toISOString(),
      status: this.status,
      winningTicketNumber: this._winningTicketNumber,
      winnerUserId: this._winnerUserId,
      ticketAllocation: this._ticketAllocation.toObject(),
    };
  }
}

module.exports = Raffle;