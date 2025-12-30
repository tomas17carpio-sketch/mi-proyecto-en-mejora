/**
 * @fileoverview Mapper between the Ticket persistence model and the Ticket domain entity.
 */

/**
 * Represents a Ticket entity in the domain layer.
 * @typedef {object} TicketDomain
 * @property {string} id - The unique identifier.
 * @property {string} raffleId - The ID of the associated raffle.
 * @property {string} userId - The ID of the user who owns the ticket.
 * @property {number} ticketNumber - The ticket's unique number within the raffle.
 * @property {boolean} isWinner - Whether this is the winning ticket.
 * @property {Date} purchasedAt - The purchase timestamp.
 */

class TicketPersistenceMapper {
  /**
   * Converts a Ticket persistence model instance to a Ticket domain entity.
   * @param {import('../models/TicketModel')} ticketDocument - The Mongoose ticket document.
   * @returns {TicketDomain|null} The corresponding domain entity or null.
   */
  static toDomain(ticketDocument) {
    if (!ticketDocument) {
      return null;
    }

    const { _id, __v, raffleId, userId, ...ticketObject } = ticketDocument.toObject();

    return {
      id: _id.toString(),
      raffleId: raffleId.toString(),
      userId: userId.toString(),
      ...ticketObject,
    };
  }

  /**
   * Converts a Ticket domain entity to a format suitable for persistence.
   * @param {TicketDomain} ticketEntity - The domain ticket entity.
   * @returns {object} An object with the fields to be persisted.
   */
  static toPersistence(ticketEntity) {
    if (!ticketEntity) {
      return null;
    }

    const { id, raffleId, userId, ...persistenceData } = ticketEntity;

    return {
      ...persistenceData,
      raffleId,
      userId,
    };
  }
}

module.exports = TicketPersistenceMapper;