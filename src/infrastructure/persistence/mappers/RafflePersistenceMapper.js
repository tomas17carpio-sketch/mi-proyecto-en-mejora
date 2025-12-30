/**
 * @fileoverview Mapper between the Raffle persistence model and the Raffle domain entity.
 */

/**
 * Represents a Raffle entity in the domain layer.
 * @typedef {object} RaffleDomain
 * @property {string} id - The unique identifier.
 * @property {string} title - The title of the raffle.
 * @property {string} description - The description.
 * @property {string} prize - The prize description.
 * @property {number} totalTickets - Total tickets available.
 * @property {number} ticketPrice - Price per ticket.
 * @property {Date} startDate - Start date of the raffle.
 * @property {Date} endDate - End date of the raffle.
 * @property {boolean} isActive - Raffle active status.
 * @property {string|null} winnerId - ID of the winner, or null if not decided.
 * @property {Date} createdAt - Creation timestamp.
 */

class RafflePersistenceMapper {
  /**
   * Converts a Raffle persistence model instance to a Raffle domain entity.
   * @param {import('../models/RaffleModel')} raffleDocument - The Mongoose raffle document.
   * @returns {RaffleDomain|null} The corresponding domain entity or null.
   */
  static toDomain(raffleDocument) {
    if (!raffleDocument) {
      return null;
    }

    const { _id, __v, winnerId, ...raffleObject } = raffleDocument.toObject();

    return {
      id: _id.toString(),
      // Convert ObjectId to string, or null if it doesn't exist
      winnerId: winnerId ? winnerId.toString() : null,
      ...raffleObject,
    };
  }

  /**
   * Converts a Raffle domain entity to a format suitable for persistence.
   * @param {RaffleDomain} raffleEntity - The domain raffle entity.
   * @returns {object} An object with the fields to be persisted.
   */
  static toPersistence(raffleEntity) {
    if (!raffleEntity) {
      return null;
    }

    const { id, winnerId, ...persistenceData } = raffleEntity;

    return {
      ...persistenceData,
      // The persistence layer expects an ObjectId for winnerId.
      // The service layer is responsible for this conversion if needed,
      // but we prepare the data structure here.
      // Note: Mongoose can often handle string-to-ObjectId conversion automatically.
      winnerId: winnerId || undefined, // Use undefined for optional fields to avoid setting them to null in DB
    };
  }
}

module.exports = RafflePersistenceMapper;