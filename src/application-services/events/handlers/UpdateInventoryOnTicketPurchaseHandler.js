/**
 * @fileoverview Handler to update raffle inventory when a ticket is purchased.
 * Ensures that purchased tickets are marked as unavailable to prevent double-selling.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const logger = require('../../../../shared/utils/logger');

/**
 * Handles the TicketPurchasedEvent by updating the raffle's inventory.
 * This is a critical handler to maintain data consistency.
 */
class UpdateInventoryOnTicketPurchaseHandler {
  /**
   * Creates an instance of the handler.
   * It receives its dependencies via constructor injection.
   * @param {Object} raffleRepository - A repository to manage raffle aggregates.
   */
  constructor(raffleRepository) {
    if (!raffleRepository) {
      throw new Error('UpdateInventoryOnTicketPurchaseHandler requires a raffleRepository.');
    }
    /**
     * The repository used to persist raffle state changes.
     * @type {Object}
     * @private
     */
    this._raffleRepository = raffleRepository;
  }

  /**
   * The main handle method called by the event dispatcher.
   * @param {TicketPurchasedEvent} event - The event containing purchase details.
   * @returns {Promise<void>} A promise that resolves when the handler is done.
   */
  async handle(event) {
    const { raffleId, ticketNumbers } = event.data;
    logger.info(`[Handler] Updating inventory for raffle ${raffleId} with purchased tickets: ${ticketNumbers.join(', ')}`);

    try {
      // 1. Retrieve the current state of the raffle aggregate.
      const raffle = await this._raffleRepository.findById(raffleId);
      if (!raffle) {
        throw new Error(`Raffle with ID ${raffleId} not found.`);
      }

      // 2. Apply the business logic to update the inventory.
      // The raffle entity itself should contain the logic to mark tickets as sold.
      raffle.markTicketsAsSold(ticketNumbers);

      // 3. Persist the updated state of the raffle.
      await this._raffleRepository.save(raffle);

      logger.info(`[Handler] Successfully updated inventory for raffle ${raffleId}.`);
    } catch (error) {
      // Log the error but do not re-throw it.
      // This prevents a single failing handler from crashing the entire event dispatching process.
      logger.error(`[Handler] Failed to update inventory for raffle ${raffleId}: ${error.message}`, error);
    }
  }
}

module.exports = UpdateInventoryOnTicketPurchaseHandler;