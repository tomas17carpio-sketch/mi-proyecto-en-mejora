/**
 * @fileoverview A Value Object for managing ticket allocation within a raffle.
 * Encapsulates the logic for reserving, releasing, and finding available tickets.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * Represents the allocation logic for tickets in a raffle.
 * This is a Value Object, meaning it is immutable and defined by its attributes.
 */
class TicketAllocation {
  /**
   * Creates an instance of a TicketAllocation.
   * @param {number} totalTickets - The total number of tickets in the raffle.
   * @param {Set<number>} [reservedTickets=new Set()] - A set of currently reserved ticket numbers.
   */
  constructor(totalTickets, reservedTickets = new Set()) {
    if (!Number.isInteger(totalTickets) || totalTickets <= 0) {
      throw new Error('TicketAllocation: El total de tickets debe ser un entero positivo.');
    }
    if (!(reservedTickets instanceof Set)) {
      throw new Error('TicketAllocation: Los tickets reservados deben ser un Set.');
    }

    /**
     * The total number of tickets for the raffle.
     * @type {number}
     * @readonly
     */
    this._totalTickets = totalTickets;

    /**
     * A Set of currently reserved ticket numbers.
     * Using a Set provides O(1) complexity for add, delete, and has operations.
     * @type {Set<number>}
     * @readonly
     */
    this._reservedTickets = new Set(reservedTickets);
  }

  /**
   * Checks if a specific ticket number is available (not reserved).
   * @param {number} ticketNumber - The ticket number to check.
   * @returns {boolean} True if the ticket is available, false otherwise.
   */
  isAvailable(ticketNumber) {
    return ticketNumber > 0 && ticketNumber <= this._totalTickets && !this._reservedTickets.has(ticketNumber);
  }

  /**
   * Reserves a list of ticket numbers.
   * @param {number[]} ticketNumbers - The ticket numbers to reserve.
   * @returns {TicketAllocation} A new TicketAllocation instance with the updated reservations.
   */
  reserve(ticketNumbers) {
    if (!Array.isArray(ticketNumbers)) {
      throw new Error('TicketAllocation: Los números de ticket a reservar deben ser un array.');
    }

    const newReservedSet = new Set(this._reservedTickets);
    for (const number of ticketNumbers) {
      if (!this.isAvailable(number)) {
        throw new Error(`TicketAllocation: El ticket número ${number} no está disponible.`);
      }
      newReservedSet.add(number);
    }

    // Return a new instance, maintaining immutability
    return new TicketAllocation(this._totalTickets, newReservedSet);
  }

  /**
   * Releases (un-reserves) a list of ticket numbers.
   * @param {number[]} ticketNumbers - The ticket numbers to release.
   * @returns {TicketAllocation} A new TicketAllocation instance with the updated reservations.
   */
  release(ticketNumbers) {
    if (!Array.isArray(ticketNumbers)) {
      throw new Error('TicketAllocation: Los números de ticket a liberar deben ser un array.');
    }

    const newReservedSet = new Set(this._reservedTickets);
    for (const number of ticketNumbers) {
      newReservedSet.delete(number);
    }

    // Return a new instance, maintaining immutability
    return new TicketAllocation(this._totalTickets, newReservedSet);
  }

  /**
   * Gets an array of all currently available ticket numbers.
   * @returns {number[]} An array of available ticket numbers.
   */
  getAvailableTickets() {
    const available = [];
    for (let i = 1; i <= this._totalTickets; i++) {
      if (this.isAvailable(i)) {
        available.push(i);
      }
    }
    return available;
  }

  /**
   * Returns a plain object representation of the allocation.
   * @returns {Object<string, any>} A plain object for serialization.
   */
  toObject() {
    return {
      totalTickets: this._totalTickets,
      reservedTickets: Array.from(this._reservedTickets),
      availableCount: this.getAvailableTickets().length,
    };
  }
}

module.exports = TicketAllocation;