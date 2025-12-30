const BaseRepository = require('./BaseRepository');

/**
 * Repository for Raffle entities.
 */
class RaffleRepository extends BaseRepository {
  constructor(dbClient, logger) {
    super(dbClient, logger, 'raffles');
  }

  /**
   * Finds all raffles that are currently active.
   * @returns {Promise<object[]>} An array of active raffle objects.
   */
  async findActive() {
    const now = new Date();
    const filter = {
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    };
    return this.findMany(filter);
  }

  /**
   * Adds a ticket ID to a raffle's list of sold tickets.
   * This is an atomic operation to prevent race conditions.
   * @param {string} raffleId - The ID of the raffle.
   * @param {string} ticketId - The ID of the ticket to add.
   * @returns {Promise<object>} The updated raffle object.
   */
  async addTicket(raffleId, ticketId) {
    const operation = `addTicket.${this.collectionName}`;
    this.logger.info({ raffleId, ticketId }, `Attempting to add ticket to raffle`);
    try {
      const result = await this.dbClient.updateOne(
        this.collectionName,
        { _id: raffleId, isActive: true },
        { $push: { soldTicketIds: ticketId }, $inc: { currentTicketCount: 1 } }
      );

      if (result.matchedCount === 0) {
        throw new Error('Raffle not found or not active.');
      }

      this.logger.info({ raffleId, ticketId }, `Successfully added ticket to raffle`);
      return this.findById(raffleId);
    } catch (error) {
      this.logger.error({ error, raffleId, ticketId }, `Failed to add ticket to raffle`);
      // In a real app, you might wrap this in a custom ConcurrencyError
      throw new DatabaseError(operation, error);
    }
  }
}

module.exports = RaffleRepository;