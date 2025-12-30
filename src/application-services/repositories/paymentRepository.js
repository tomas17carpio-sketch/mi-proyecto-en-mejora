const BaseRepository = require('./BaseRepository');

/**
 * Repository for Payment entities.
 */
class PaymentRepository extends BaseRepository {
  constructor(dbClient, logger) {
    super(dbClient, logger, 'payments');
  }

  /**
   * Finds all payments with a specific status (e.g., 'completed', 'pending', 'failed').
   * @param {string} status - The payment status.
   * @returns {Promise<object[]>} An array of payment objects.
   */
  async findByStatus(status) {
    return this.findMany({ status });
  }

  /**
   * Creates a new payment record.
   * @param {object} paymentData - Data for the payment (userId, amount, raffleId, etc.).
   * @returns {Promise<object>} The newly created payment object.
   */
  async createPayment(paymentData) {
    const paymentToCreate = {
      ...paymentData,
      status: 'pending', // Default status
      createdAt: new Date(),
    };
    return this.create(paymentToCreate);
  }
}

module.exports = PaymentRepository;