/**
 * @fileoverview Event dispatched when one or more tickets are purchased.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const DomainEvent = require('../../../domain/shared/DomainEvent');

/**
 * Represents the event of one or more tickets being purchased.
 */
class TicketPurchasedEvent extends DomainEvent {
  /**
   * Creates an instance of a TicketPurchasedEvent.
   * @param {string} aggregateId - The ID of the Raffle aggregate.
   * @param {Object<string, any>} ticketData - The data related to the ticket purchase.
   */
  constructor(aggregateId, ticketData) {
    super('TicketPurchased', aggregateId, {
      raffleId: ticketData.raffleId,
      userId: ticketData.userId,
      ticketNumbers: ticketData.ticketNumbers, // Array of purchased numbers
      totalPrice: ticketData.totalPrice,
      currency: ticketData.currency || 'VES', // Default to Venezuelan Bolívar
    });
  }
}

module.exports = TicketPurchasedEvent;