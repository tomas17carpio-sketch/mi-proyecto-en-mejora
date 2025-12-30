/**
 * @fileoverview Event dispatched when a raffle draw has been performed and a winner selected.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const DomainEvent = require('../../../domain/shared/DomainEvent');

/**
 * Represents the event of a raffle being drawn.
 */
class RaffleDrawnEvent extends DomainEvent {
  /**
   * Creates an instance of a RaffleDrawnEvent.
   * @param {string} aggregateId - The ID of the Raffle aggregate.
   * @param {Object<string, any>} drawData - The data related to the raffle draw.
   */
  constructor(aggregateId, drawData) {
    super('RaffleDrawn', aggregateId, {
      raffleId: drawData.raffleId,
      winningTicketNumber: drawData.winningTicketNumber,
      winnerUserId: drawData.winnerUserId,
      drawDate: drawData.drawDate.toISOString(),
    });
  }
}

module.exports = RaffleDrawnEvent;