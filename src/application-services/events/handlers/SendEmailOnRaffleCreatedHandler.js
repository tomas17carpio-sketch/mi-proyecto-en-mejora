/**
 * @fileoverview Handler to send a notification email when a raffle is created.
 * Demonstrates dependency inversion by relying on a service interface, not a concrete implementation.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const logger = require('../../../../shared/utils/logger');

/**
 * Handles the RaffleCreatedEvent by sending a notification.
 * This handler is decoupled from the email implementation.
 */
class SendEmailOnRaffleCreatedHandler {
  /**
   * Creates an instance of the handler.
   * It receives its dependencies via constructor injection.
   * @param {Object} notificationService - An object implementing a 'sendRaffleCreatedNotification' method.
   */
  constructor(notificationService) {
    /**
     * The service used to send the notification.
     * @type {Object}
     * @private
     */
    this._notificationService = notificationService;
  }

  /**
   * The main handle method called by the event dispatcher.
   * It contains the logic to be executed when the event occurs.
   * @param {RaffleCreatedEvent} event - The RaffleCreatedEvent instance.
   * @returns {Promise<void>} A promise that resolves when the handler is done.
   */
  async handle(event) {
    try {
      logger.info(`[Handler] Handling RaffleCreatedEvent for raffle: ${event.aggregateId}`);
      
      // The handler delegates the actual sending logic to the injected service.
      await this._notificationService.sendRaffleCreatedNotification(event.data);
      
      logger.info(`[Handler] Successfully sent notification for RaffleCreatedEvent.`);
    } catch (error) {
      // Log the error but do not re-throw it.
      // This prevents a single failing handler from crashing the entire event dispatching process.
      logger.error(`[Handler] Failed to handle RaffleCreatedEvent: ${error.message}`, error);
    }
  }
}

module.exports = SendEmailOnRaffleCreatedHandler;