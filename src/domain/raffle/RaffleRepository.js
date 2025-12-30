/**
 * @fileoverview The repository interface for the Raffle aggregate.
 * Defines the contract for all data persistence operations related to Raffle.
 * This is a key piece for decoupling the domain from the infrastructure.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * Defines the contract that any RaffleRepository implementation must follow.
 * This interface is not instantiated. It serves as a structural guide.
 * All methods are asynchronous to account for I/O operations.
 */
class IRaffleRepository {
  /**
   * Finds a raffle by its unique identifier.
   * @param {string} id - The ID of the raffle to find.
   * @returns {Promise<import('../shared/Entity').Raffle|null>} A promise that resolves with the Raffle entity or null if not found.
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented.');
  }

  /**
   * Saves a raffle aggregate (create or update).
   * @param {import('../shared/Entity').Raffle} raffle - The Raffle aggregate to save.
   * @returns {Promise<import('../shared/Entity').Raffle>} A promise that resolves with the saved Raffle entity.
   */
  async save(raffle) {
    throw new Error('Method save() must be implemented.');
  }

  /**
   * Finds raffles by their current status.
   * @param {import('./RaffleStatus').RaffleStatus} status - The status to filter by.
   * @returns {Promise<import('../shared/Entity').Raffle[]>} A promise that resolves with an array of Raffle entities.
   */
  async findByStatus(status) {
    throw new Error('Method findByStatus() must be implemented.');
  }

  /**
   * Finds a raffle by its ID and includes its associated tickets.
   * This is an example of a more specific query for performance optimization.
   * @param {string} id - The ID of the raffle.
   * @returns {Promise<Object|null>} A promise that resolves with an object containing the raffle and its tickets, or null.
   */
  async findByIdWithTickets(id) {
    throw new Error('Method findByIdWithTickets() must be implemented.');
  }
}

module.exports = IRaffleRepository;