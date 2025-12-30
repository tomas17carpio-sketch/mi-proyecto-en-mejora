/**
 * @fileoverview Handler to notify the winner when a raffle is drawn.
 * Uses a notification service to communicate with the winner.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const logger = require('../../../../shared/utils/logger');

/**
 * Handles the RaffleDrawnEvent by notifying the selected winner.
 */
class NotifyWinnerOnDrawHandler {
  /**
   * Creates an instance of the handler.
   * @param {Object} notificationService - A service to send notifications (email, SMS, etc.).
   * @param {Object} userRepository - A repository to fetch user details.
   */
  constructor(notificationService, userRepository) {
    if (!notificationService || !userRepository) {
      throw new Error('NotifyWinnerOnDrawHandler requires notificationService and userRepository.');
    }
    this._notificationService = notificationService;
    this._userRepository = userRepository;
  }

  /**
   * Handles the RaffleDrawnEvent.
   * @param {RaffleDrawnEvent} event - The event containing draw details.
   * @returns {Promise<void>}
   */
  async handle(event) {
    const { raffleId, winnerUserId, winningTicketNumber } = event.data;
    logger.info(`[Handler] Notifying winner ${winnerUserId} for raffle ${raffleId}`);

    try {
      // 1. Fetch the winner's user details.
      const winner = await this._userRepository.findById(winnerUserId);
      if (!winner) {
        throw new Error(`User with ID ${winnerUserId} not found.`);
      }

      // 2. Prepare the notification content.
      const notificationPayload = {
        recipient: { email: winner.email, name: winner.name },
        subject: '¡Felicidades! ¡Has ganado una rifa!',
        body: `¡Felicidades, ${winner.name}! Has sido el ganador de la rifa con el número de ticket ${winningTicketNumber}. Ponte en contacto para reclamar tu premio.`,
      };

      // 3. Delegate the actual sending to the notification service.
      await this._notificationService.sendWinnerNotification(notificationPayload);

      logger.info(`[Handler] Successfully notified winner ${winnerUserId} for raffle ${raffleId}.`);
    } catch (error) {
      logger.error(`[Handler] Failed to notify winner for raffle ${raffleId}: ${error.message}`, error);
    }
  }
}

module.exports = NotifyWinnerOnDrawHandler;