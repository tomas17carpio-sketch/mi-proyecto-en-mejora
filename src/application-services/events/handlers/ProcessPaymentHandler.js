/**
 * @fileoverview Handler to process a confirmed payment and finalize the ticket purchase.
 * Creates the Ticket entities and links them to the user.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const logger = require('../../../../shared/utils/logger');

/**
 * Handles the PaymentProcessedEvent to finalize a ticket purchase.
 * This is the final step in the purchase workflow.
 */
class ProcessPaymentHandler {
  /**
   * Creates an instance of the handler.
   * @param {Object} ticketRepository - A repository to manage ticket entities.
   */
  constructor(ticketRepository) {
    if (!ticketRepository) {
      throw new Error('ProcessPaymentHandler requires a ticketRepository.');
    }
    this._ticketRepository = ticketRepository;
  }

  /**
   * Handles the PaymentProcessedEvent.
   * @param {PaymentProcessedEvent} event - The event containing payment details.
   * @returns {Promise<void>}
   */
  async handle(event) {
    const { raffleId, userId, ticketNumbers, status } = event.data;

    // Only proceed if the payment was successful.
    if (status !== 'completed') {
      logger.info(`[Handler] Payment for raffle ${raffleId} was not completed (status: ${status}). Skipping ticket creation.`);
      return;
    }

    logger.info(`[Handler] Processing ${ticketNumbers.length} tickets for user ${userId} in raffle ${raffleId}`);

    try {
      // 1. Create a Ticket entity for each purchased number.
      const ticketsToCreate = ticketNumbers.map(number => ({
        raffleId,
        userId,
        number,
        // The status of the ticket could be an enum or value object
        status: 'SOLD', 
        purchaseDate: new Date(),
      }));

      // 2. Persist all the new tickets in a single operation for atomicity.
      await this._ticketRepository.createMany(ticketsToCreate);

      logger.info(`[Handler] Successfully created ${ticketsToCreate.length} tickets for user ${userId} in raffle ${raffleId}.`);
    } catch (error) {
      logger.error(`[Handler] Failed to process payment for raffle ${raffleId}: ${error.message}`, error);
    }
  }
}

module.exports = ProcessPaymentHandler;