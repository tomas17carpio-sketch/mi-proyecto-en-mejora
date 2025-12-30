/**
 * @fileoverview The repository interface for the Payment aggregate.
 * Defines the contract for all data persistence operations related to Payments.
 * This is a key piece for decoupling the domain from the infrastructure.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * Defines the contract that any PaymentRepository implementation must follow.
 * This interface is not instantiated. It serves as a structural guide.
 */
class IPaymentRepository {
  /**
   * Finds a payment by its unique identifier.
   * @param {string} id - The ID of the payment to find.
   * @returns {Promise<import('./Payment').Payment|null>} A promise that resolves with the Payment aggregate or null if not found.
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented by the concrete repository.');
  }

  /**
   * Saves a payment aggregate (create or update).
   * @param {import('./Payment').Payment} payment - The Payment aggregate to save.
   * @returns {Promise<import('./Payment').Payment>} A promise that resolves with the saved Payment aggregate.
   */
  async save(payment) {
    throw new Error('Method save() must be implemented by the concrete repository.');
  }

  /**
   * Finds all payments associated with a specific user.
   * Useful for a user's payment history page.
   * @param {string} userId - The ID of the user.
   * @returns {Promise<import('./Payment').Payment[]>} A promise that resolves with an array of Payment aggregates.
   */
  async findByUserId(userId) {
    throw new Error('Method findByUserId() must be implemented by the concrete repository.');
  }

  /**
   * Finds all payments with a specific status.
   * Useful for administrative dashboards and reporting.
   * @param {import('./PaymentStatus').PaymentStatus} status - The status to filter by.
   * @returns {Promise<import('./Payment').Payment[]>} A promise that resolves with an array of Payment aggregates.
   */
  async findByStatus(status) {
    throw new Error('Method findByStatus() must be implemented by the concrete repository.');
  }
}

module.exports = IPaymentRepository;