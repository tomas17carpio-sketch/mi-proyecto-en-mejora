/**
 * @fileoverview Event dispatched when a new raffle is created.
 * This event can trigger side effects like sending notifications or updating a read model.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const DomainEvent = require('../../../domain/shared/DomainEvent');

/**
 * Represents the event of a raffle being created.
 * It extends the base DomainEvent to inherit its properties and behavior.
 */
class RaffleCreatedEvent extends DomainEvent {
  /**
   * Creates an instance of a RaffleCreatedEvent.
   * @param {string} aggregateId - The ID of the Raffle aggregate.
   * @param {Object<string, any>} raffleData - The public data of the created raffle.
   */
  constructor(aggregateId, raffleData) {
    super('RaffleCreated', aggregateId, {
      title: raffleData.title,
      description: raffleData.description,
      drawDate: raffleData.drawDate.toISOString(), // Standardize date for serialization
      ticketPrice: raffleData.ticketPrice,
    });
  }
}

module.exports = RaffleCreatedEvent;