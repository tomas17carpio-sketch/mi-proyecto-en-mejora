/**
 * @fileoverview The repository interface for the Ticket aggregate.
 * Defines the contract for all data persistence operations related to tickets.
 * This is a key piece of the Domain-Driven Design (DDD) pattern, ensuring the domain layer
 * is completely decoupled from the infrastructure (database, file system, etc.).
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * Defines the contract that any Ticket repository implementation must follow.
 * This interface is not instantiated. It serves as a structural guide and a guarantee
 * of available operations for the application services layer.
 */
class ITicketRepository {
  /**
   * Finds a single ticket by its unique identifier.
   * @param {string} id - The unique identifier of the ticket.
   * @returns {Promise<import('./Ticket').Ticket|null>} A promise that resolves with the Ticket entity or null if not found.
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented by the concrete repository.');
  }

  /**
   * Saves a ticket entity (create or update).
   * The implementation should handle the logic to determine whether to create or update.
   * @param {import('./Ticket').Ticket} ticket - The Ticket aggregate root to save.
   * @returns {Promise<import('./Ticket').Ticket>} A promise that resolves with the saved Ticket entity.
   */
  async save(ticket) {
    throw new Error('Method save() must be implemented by the concrete repository.');
  }

  /**
   * Finds all tickets associated with a specific raffle.
   * Useful for displaying all tickets of a raffle, including their status.
   * @param {string} raffleId - The unique identifier of the raffle.
   * @returns {Promise<import('./Ticket').Ticket[]>} A promise that resolves with an array of Ticket entities.
   */
  async findByRaffleId(raffleId) {
    throw new Error('Method findByRaffleId() must be implemented by the concrete repository.');
  }

  /**
   * Finds all tickets owned by a specific user.
   * Useful for a user's profile page to see their ticket history.
   * @param {string} userId - The unique identifier of the user.
   * @returns {Promise<import('./Ticket').Ticket[]>} A promise that resolves with an array of Ticket entities.
   */
  async findByUserId(userId) {
    throw new Error('Method findByUserId() must be implemented by the concrete repository.');
  }

  /**
   * Finds all tickets with a 'SOLD' status for a specific raffle.
   * Useful for administrative purposes or analytics.
   * @param {string} raffleId - The unique identifier of the raffle.
   * @returns {Promise<import('./Ticket').Ticket[]>} A promise that resolves with an array of sold Ticket entities.
   */
  async findSoldTicketsByRaffleId(raffleId) {
    throw new Error('Method findSoldTicketsByRaffleId() must be implemented by the concrete repository.');
  }

  /**
   * Updates multiple ticket entities in a single atomic operation.
   * This is highly efficient for marking multiple tickets as 'SOLD' after a payment is confirmed.
   * @param {import('./Ticket').Ticket[]} tickets - An array of Ticket entities to update.
   * @returns {Promise<void>} A promise that resolves when the update operation is complete.
   */
  async updateMany(tickets) {
    throw new Error('Method updateMany() must be implemented by the concrete repository.');
  }

  /**
   * Finds a specific ticket by its number within a specific raffle.
   * This is a common query to check if a ticket number is already taken.
   * @param {string} raffleId - The unique identifier of the raffle.
   * @param {number} ticketNumber - The number of the ticket to find.
   * @returns {Promise<import('./Ticket').Ticket|null>} A promise that resolves with the Ticket entity or null if not found.
   */
  async findByRaffleIdAndNumber(raffleId, ticketNumber) {
    throw new Error('Method findByRaffleIdAndNumber() must be implemented by the concrete repository.');
  }
}

module.exports = ITicketRepository;