const BaseRepository = require('./BaseRepository');

/**
 * Repository for Ticket entities.
 */
class TicketRepository extends BaseRepository {
  constructor(dbClient, logger) {
    super(dbClient, logger, 'tickets');
  }

  /**
   * Finds all tickets belonging to a specific user.
   * @param {string} userId - The ID of the user.
   * @returns {Promise<object[]>} An array of ticket objects.
   */
  async findByUserId(userId) {
    return this.findMany({ userId });
  }

  /**
   * Finds all tickets for a specific raffle.
   * @param {string} raffleId - The ID of the raffle.
   * @returns {Promise<object[]>} An array of ticket objects.
   */
  async findByRaffleId(raffleId) {
    return this.findMany({ raffleId });
  }
}

module.exports = TicketRepository;